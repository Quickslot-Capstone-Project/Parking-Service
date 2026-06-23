const path = require("path");
require("dotenv").config();
require("dotenv").config({ path: path.join(__dirname, "..", ".env.local"), override: true });
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const { loadSecretsIntoEnv } = require("./config/secretsManager");

const buildApp = () => {
  const aiRoutes = require("./routes/aiRoutes");
  const bookingRoutes = require("./routes/bookingRoutes");

  const app = express();
  app.use(cors({ origin: process.env.CORS_ORIGIN || "*" }));
  app.use(express.json());
  app.use(morgan("dev"));
  app.use("/", bookingRoutes);
  app.use("/ai", aiRoutes);
  app.use("/api/ai", aiRoutes);

  return app;
};

const start = async () => {
  try {
    const secrets = await loadSecretsIntoEnv({ serviceName: "booking" });
    if (secrets.loaded) {
      console.log(`Loaded ${secrets.keys.length} booking service secret value(s) from AWS Secrets Manager`);
    }

    const app = buildApp();
    const port = process.env.PORT || 4003;
    app.listen(port, () => {
      console.log(`Booking service listening on port ${port}`);
    });
  } catch (error) {
    console.error("Booking service failed to start", error);
    process.exit(1);
  }
};

start();

