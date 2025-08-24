require("dotenv").config();
const { runConsumer } = require("./kafkaConsumer");

(async () => {
  console.log("🚀 Starting Notification Service...");
  await runConsumer();
})();
