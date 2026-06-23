require("dotenv").config();
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const { loadSecretsIntoEnv } = require("./config/secretsManager");

const buildApp = () => {
  const notificationRoutes = require("./routes/notificationRoutes");

  const app = express();
  app.use(cors({ origin: process.env.CORS_ORIGIN || "*" }));
  app.use(express.json());
  app.use(morgan("dev"));
  app.use("/", notificationRoutes);

  return app;
};

const start = async () => {
  try {
    const secrets = await loadSecretsIntoEnv({ serviceName: "notification" });
    if (secrets.loaded) {
      console.log(`Loaded ${secrets.keys.length} notification service secret value(s) from AWS Secrets Manager`);
    }

    const { startNotificationQueueConsumer } = require("./services/notificationQueueConsumer");
    const app = buildApp();
    const port = process.env.PORT || 4006;
    app.listen(port, () => {
      console.log(`Notification service listening on port ${port}`);
    });
    startNotificationQueueConsumer();
  } catch (error) {
    console.error("Notification service failed to start", error);
    process.exit(1);
  }
};

start();
