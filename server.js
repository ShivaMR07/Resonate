require("dotenv").config();
const mongoose = require("mongoose");
const { validateEnv } = require("./src/config/env");
const app = require("./src/app");
const connectDB = require("./src/config/db");

const PORT = process.env.PORT || 5000;

async function startServer() {
  validateEnv();
  await connectDB(process.env.MONGO_URI);
  const server = app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });

  function shutdown(signal) {
    console.log(`${signal} received, closing server...`);
    server.close(async () => {
      try {
        await mongoose.connection.close(false);
        console.log("MongoDB connection closed");
      } catch (e) {
        console.error(e.message);
      }
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10_000).unref();
  }

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
}

startServer().catch((error) => {
  console.error("Failed to start server:", error.message);
  process.exit(1);
});
