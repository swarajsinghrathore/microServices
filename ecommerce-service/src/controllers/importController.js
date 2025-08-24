const path = require('path');
const { bulkImportQueue } = require('../queues/bulkImport.queue');
const { randomUUID } = require('crypto');

exports.enqueueImport = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'CSV file required in `file` field' });
    }
    const requestId = randomUUID();

    const filePath = path.resolve(req.file.path);

    const job = await bulkImportQueue.add(
      'bulk-import',
      { filePath, requestId },
      {
        attempts: 3,
        backoff: { type: 'exponential', delay: 3000 },
        removeOnComplete: true,
        removeOnFail: false,
      }
    );

    return res.json({
      message: 'Import enqueued',
      requestId,
      jobId: job.id,
    });
  } catch (err) {
    console.error('enqueueImport error:', err);
    return res.status(500).json({ error: 'Failed to enqueue import' });
  }
};
