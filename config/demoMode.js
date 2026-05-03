const isDemoMode = () => process.env.USE_IN_MEMORY_DB === "true";

module.exports = { isDemoMode };
