const esClient = require("../config/elastic");

const INDEX = process.env.ELASTICSEARCH_INDEX || "products";

async function ensureProductIndex() {
  const exists = await esClient.indices.exists({ index: INDEX });
  if (!exists) {
    await esClient.indices.create({
      index: INDEX,
      mappings: {
        properties: {
          name: { type: "text", fields: { keyword: { type: "keyword" } } },
          description: { type: "text" },
          price: { type: "double" },
          category: { type: "keyword" },
          stock: { type: "integer" },
          createdAt: { type: "date" },
          updatedAt: { type: "date" }
        }
      }
    });
    console.log(`Created Elasticsearch index "${INDEX}"`);
  }
}

async function indexProduct(product) {
  await esClient.index({
    index: INDEX,
    id: product._id.toString(),
    document: {
      name: product.name,
      description: product.description,
      price: product.price,
      category: product.category,
      stock: product.stock,
      createdAt: product.createdAt,
      updatedAt: product.updatedAt
    },
    refresh: "wait_for"
  });
}

async function removeProduct(id) {
  await esClient.delete({
    index: INDEX,
    id: id.toString(),
    refresh: "wait_for"
  }).catch(err => {
    // Ignore if not found
    if (err?.meta?.statusCode !== 404) throw err;
  });
}

async function searchProducts({ q, category, minPrice, maxPrice, from = 0, size = 20 }) {
  const must = [];
  const filter = [];

  if (q) {
    must.push({
      multi_match: {
        query: q,
        fields: ["name^3", "description"]
      }
    });
  }

  if (category) filter.push({ term: { category } });

  if (minPrice != null || maxPrice != null) {
    filter.push({
      range: {
        price: {
          gte: minPrice != null ? Number(minPrice) : 0,
          lte: maxPrice != null ? Number(maxPrice) : 1e12
        }
      }
    });
  }

  const result = await esClient.search({
    index: INDEX,
    from,
    size,
    query: { bool: { must, filter } }
  });

  return result.hits.hits.map(h => ({ id: h._id, ...h._source }));
}

module.exports = {
  ensureProductIndex,
  indexProduct,
  removeProduct,
  searchProducts
};
