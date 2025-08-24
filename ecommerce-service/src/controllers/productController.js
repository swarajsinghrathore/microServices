const Product = require("../models/Product");
const { indexProduct, removeProduct, searchProducts } = require("../services/elasticService");
const { publishEvent } = require("../config/kafka");

const TOPIC = process.env.KAFKA_PRODUCT_TOPIC || "product-events";

// CREATE
exports.create = async (req, res) => {
  try {
    const product = await Product.create(req.body);
    await indexProduct(product);
    await publishEvent(TOPIC, { type: "CREATED", product });
    res.status(201).json(product);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// LIST (with optional pagination)
exports.list = async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page || "1", 10));
  const limit = Math.max(1, Math.min(100, parseInt(req.query.limit || "20", 10)));
  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    Product.find().skip(skip).limit(limit).sort({ createdAt: -1 }),
    Product.countDocuments()
  ]);

  res.json({ page, limit, total, items });
};

// GET by id
exports.getById = async (req, res) => {
  const p = await Product.findById(req.params.id);
  if (!p) return res.status(404).json({ error: "Not found" });
  res.json(p);
};

// UPDATE
exports.update = async (req, res) => {
  try {
    const p = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!p) return res.status(404).json({ error: "Not found" });

    await indexProduct(p);
    await publishEvent(TOPIC, { type: "UPDATED", product: p });
    res.json(p);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// DELETE
exports.remove = async (req, res) => {
  try {
    const p = await Product.findByIdAndDelete(req.params.id);
    if (!p) return res.status(404).json({ error: "Not found" });

    await removeProduct(p._id);
    await publishEvent(TOPIC, { type: "DELETED", product: p });
    res.json({ message: "Deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// SEARCH via Elasticsearch
exports.search = async (req, res) => {
  try {
    const { q, category, minPrice, maxPrice, from, size } = req.query;
    const results = await searchProducts({ q, category, minPrice, maxPrice, from: Number(from || 0), size: Number(size || 20) });
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
