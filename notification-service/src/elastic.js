const { Client } = require("@elastic/elasticsearch");

const esClient = new Client({ node: "http://elasticsearch:9200" });

const indexNotification = async (event) => {
  try {
    await esClient.index({
      index: "notifications",
      body: {
        ...event,
        timestamp: new Date(),
      },
    });

    console.log("✅ Notification indexed in Elasticsearch");
  } catch (error) {
    console.error("❌ Error indexing notification:", error);
  }
};

module.exports = { indexNotification };
