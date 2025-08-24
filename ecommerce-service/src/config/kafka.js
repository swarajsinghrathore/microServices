const { Kafka, logLevel } = require("kafkajs");

const kafka = new Kafka({
  clientId: process.env.KAFKA_CLIENT_ID || "ecommerce-service",
  brokers: [process.env.KAFKA_BROKER || "localhost:9092"],
  logLevel: logLevel.NOTHING
});

const producer = kafka.producer({
  allowAutoTopicCreation: true,
  retry: { retries: 5 }
});

let connected = false;

async function connectProducer() {
  if (!connected) {
    await producer.connect();
    connected = true;
    console.log("Kafka producer connected");
  }
}

async function disconnectProducer() {
  if (connected) {
    await producer.disconnect();
    connected = false;
    console.log("Kafka producer disconnected");
  }
}

async function publishEvent(topic, payload) {
  if (!connected) await connectProducer();
  await producer.send({
    topic,
    messages: [{ value: JSON.stringify(payload) }]
  });
}

module.exports = {
  connectProducer,
  disconnectProducer,
  publishEvent
};
