require("dotenv").config();
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const { loadSecretsIntoEnv } = require("./config/secretsManager");

const buildApp = () => {
  const paymentRoutes = require("./routes/paymentRoutes");

  const app = express();
  app.use(cors({ origin: process.env.CORS_ORIGIN || "*" }));
  app.use(express.json());
  app.use(morgan("dev"));
  app.use("/", paymentRoutes);

  return app;
};

const start = async () => {
  try {
    const secrets = await loadSecretsIntoEnv({ serviceName: "payment" });
    if (secrets.loaded) {
      console.log(`Loaded ${secrets.keys.length} payment service secret value(s) from AWS Secrets Manager`);
    }

    const { connectDB } = require("./config/db");
    const app = buildApp();
    await connectDB(process.env.MONGO_URI);
    const port = process.env.PORT || 4004;
    app.listen(port, () => {
      console.log(`Payment service listening on port ${port}`);
    });
  } catch (error) {
    console.error("Payment service failed to start", error);
    process.exit(1);
  }
};

start();

