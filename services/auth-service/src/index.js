require("dotenv").config();
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const { loadSecretsIntoEnv } = require("./config/secretsManager");

const buildApp = () => {
  const authRoutes = require("./routes/authRoutes");

  const app = express();
  app.use(cors({ origin: process.env.CORS_ORIGIN || "*" }));
  app.use(express.json());
  app.use(morgan("dev"));
  app.use("/", authRoutes);

  return app;
};

const start = async () => {
  try {
    const secrets = await loadSecretsIntoEnv({ serviceName: "auth" });
    if (secrets.loaded) {
      console.log(`Loaded ${secrets.keys.length} auth service secret value(s) from AWS Secrets Manager`);
    }

    const { ensureSeedUsers } = require("./scripts/seed");
    const app = buildApp();
    const port = process.env.PORT || 4001;
    app.listen(port, () => {
      console.log(`Auth service listening on port ${port}`);
    });
    ensureSeedUsers().catch((error) => {
      console.error("Auth seed failed", error);
    });
  } catch (error) {
    console.error("Auth service failed to start", error);
    process.exit(1);
  }
};

start();

