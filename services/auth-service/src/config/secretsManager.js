const { GetSecretValueCommand, SecretsManagerClient } = require("@aws-sdk/client-secrets-manager");

const envKeyForService = (serviceName) =>
  serviceName ? `${String(serviceName).toUpperCase().replace(/[^A-Z0-9]+/g, "_")}_SECRETS_MANAGER_SECRET_ID` : null;

const getSecretIds = (serviceName) =>
  [
    process.env[envKeyForService(serviceName)],
    process.env.APPLICATION_SECRETS_MANAGER_SECRET_ID,
    process.env.AWS_SECRETS_MANAGER_SECRET_ID,
    process.env.SECRETS_MANAGER_SECRET_ID,
  ]
    .filter(Boolean)
    .flatMap((value) => String(value).split(","))
    .map((value) => value.trim())
    .filter(Boolean);

const loadSecretsIntoEnv = async ({ serviceName } = {}) => {
  const secretIds = getSecretIds(serviceName);
  if (!secretIds.length) return { loaded: false, secretIds: [], keys: [] };

  const client = new SecretsManagerClient({
    region: process.env.AWS_SECRETS_MANAGER_REGION || process.env.AWS_REGION || "us-east-1",
  });
  const overrideExisting = String(process.env.SECRETS_MANAGER_OVERRIDE_EXISTING || "true").toLowerCase() !== "false";
  const loadedKeys = new Set();

  for (const secretId of secretIds) {
    const response = await client.send(new GetSecretValueCommand({ SecretId: secretId }));
    const parsed = JSON.parse(response.SecretString || "{}");
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      throw new Error(`Secret ${secretId} must be a JSON object`);
    }
    Object.entries(parsed).forEach(([key, value]) => {
      if (!key || value == null || (!overrideExisting && process.env[key] != null)) return;
      process.env[key] = String(value);
      loadedKeys.add(key);
    });
  }

  return { loaded: true, secretIds, keys: Array.from(loadedKeys).sort() };
};

module.exports = { loadSecretsIntoEnv };
