require('dotenv').config();

const { Worker, QueueEvents, Job } = require('bullmq');
const IORedis = require('ioredis');
const fs = require('fs');
const path = require('path');
const { parse } = require('fast-csv');
const Product = require('../models/Product');
const esClient = require('../config/elastic'); // you export client as default
const kafkaProducer = require('../config/kafka'); // your producer instance
const connectDB = require('../config/db');       // your Mongo connect function

// ensure DB connection
connectDB();

const connection = new IORedis({
  host: process.env.REDIS_HOST || 'localhost',
  port: Number(process.env.REDIS_PORT || 6379),
  // password: process.env.REDIS_PASSWORD || undefined,
  maxRetriesPerRequest: null,
  enableReadyCheck: false,
});

// Helper: validate a row
const validateRow = (row) => {
  // expected headers: name,description,price,category,stock
  const errors = [];
  if (!row.name) errors.push('name required');
  if (!row.price || isNaN(Number(row.price))) errors.push('price invalid');
  if (!row.stock || isNaN(parseInt(row.stock))) errors.push('stock invalid');
  return errors;
};

// Helper: index a product to ES
async function indexToES(prod) {
  await esClient.index({
    index: 'products',
    document: {
      _id: String(prod._id),
      name: prod.name,
      description: prod.description,
      price: prod.price,
      category: prod.category,
      stock: prod.stock,
      updatedAt: new Date(),
    },
    id: String(prod._id),
  });
}

const worker = new Worker(
  'bulk-import-products',
  async (job) => {
    const { filePath, requestId } = job.data;

    const absPath = path.resolve(filePath);
    if (!fs.existsSync(absPath)) {
      throw new Error(`CSV not found: ${absPath}`);
    }

    let success = 0;
    let failed = 0;
    const failures = [];

    // Parse as stream to keep memory low
    await new Promise((resolve, reject) => {
      const stream = fs.createReadStream(absPath);
      const csvStream = parse({ headers: true, ignoreEmpty: true, trim: true })
        .on('error', reject)
        .on('data', async (row) => {
          // Pause to await async ops safely
          csvStream.pause();

          try {
            const errs = validateRow(row);
            if (errs.length) {
              failed++;
              failures.push({ row, errors: errs });
            } else {
              // Upsert by name (or use a SKU field if you have one)
              const update = {
                name: row.name,
                description: row.description || '',
                price: Number(row.price),
                category: row.category || '',
                stock: parseInt(row.stock),
              };
              const prod = await Product.findOneAndUpdate(
                { name: row.name },
                update,
                { upsert: true, new: true, setDefaultsOnInsert: true }
              );

              // ES index
              await indexToES(prod);

              success++;
            }
          } catch (e) {
            failed++;
            failures.push({ row, errors: [e.message] });
          } finally {
            csvStream.resume();
          }
        })
        .on('end', resolve);

      stream.pipe(csvStream);
    });

    // Publish Kafka event “bulk_import_complete”
    if (kafkaProducer && kafkaProducer.send) {
      await kafkaProducer.send({
        topic: 'product-events',
        messages: [
          {
            value: JSON.stringify({
              type: 'bulk_import_complete',
              requestId,
              success,
              failed,
              timestamp: new Date().toISOString(),
            }),
          },
        ],
      });
    }

    // Return summary
    return { success, failed, failures };
  },
  { connection, concurrency: 2 }
);

// Optional: job lifecycle logs
const events = new QueueEvents('bulk-import-products', { connection });
events.on('completed', ({ jobId, returnvalue }) => {
  console.log(`🟢 Import job ${jobId} completed`, returnvalue);
});
events.on('failed', ({ jobId, failedReason }) => {
  console.error(`🔴 Import job ${jobId} failed:`, failedReason);
});

console.log('📦 Bulk import worker running…');
