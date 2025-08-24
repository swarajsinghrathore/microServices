const { Kafka } = require("kafkajs");
const { sendEmail } = require("./email");
const { indexNotification } = require("./elastic");

const kafka = new Kafka({
  clientId: process.env.KAFKA_CLIENT_ID || "ecommerce-service",
  brokers: [process.env.KAFKA_BROKER || "localhost:9092"]
});

const consumer = kafka.consumer({ groupId: "notification-group" });

const runConsumer = async () => {
  await consumer.connect();
  console.log("✅ Notification Service connected to Kafka");

  await consumer.subscribe({ topic: "product-events", fromBeginning: true });

  await consumer.run({
    eachMessage: async ({ topic, partition, message }) => {
      const event = JSON.parse(message.value.toString());
      console.log("📩 Received Event:", event);

      // 1. Send email
      await sendEmail(
        "user@example.com", 
        "New Product Event", 
        JSON.stringify(event, null, 2)
      );

      // 2. Index in Elasticsearch
      await indexNotification(event);
    },
  });
};

module.exports = { runConsumer };
