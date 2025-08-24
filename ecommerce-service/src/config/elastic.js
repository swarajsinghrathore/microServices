const { Client } = require('@elastic/elasticsearch');

// Initialize the Elasticsearch client
const client = new Client({
  node: 'http://elasticsearch:9200',
});

// Connect and test the client
const connectElastic = async () => {
  try {
    const info = await client.info();
    console.log('✅ Connected to Elasticsearch:', info);
  } catch (error) {
    console.error('❌ Error connecting to Elasticsearch:', error);
  }
};

// Export client directly + optional connect function
module.exports = client;
module.exports.connectElastic = connectElastic;
