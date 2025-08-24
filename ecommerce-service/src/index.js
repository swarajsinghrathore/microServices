require("dotenv").config();
const express = require("express");
const connectDB = require("./config/db");
const { connectElastic } = require('./config/elastic');
const { ensureProductIndex } = require("./services/elasticService");
const productRoutes = require("./routes/productRoutes");
const { connectProducer, disconnectProducer } = require("./config/kafka");
const importRoutes = require('./routes/importRoutes');

const app = express();
app.use(express.json());

// Health
app.get("/health", (_req, res) => res.json({ status: "ok" }));

// Routes
app.use("/products", productRoutes);
app.use('/api/import', importRoutes);

const PORT = process.env.PORT || 3002;

(async () => {
  try {
    await connectDB();
    await connectElastic();      // make sure ES index exists
    await connectProducer();         // connect Kafka producer
    app.listen(PORT, () => console.log(`E-commerce service running on ${PORT}`));
  } catch (err) {
    console.error("Startup error:", err);
    process.exit(1);
  }
})();

// Graceful shutdown
async function shutdown(signal) {
  console.log(`${signal} received, closing...`);
  try {
    await disconnectProducer();
  } finally {
    process.exit(0);
  }
}
process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
