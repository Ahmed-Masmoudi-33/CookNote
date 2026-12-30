const { getDefaultConfig } = require('expo/metro-config')
const config = getDefaultConfig(__dirname)
// Keep memory available for Gradle on laptops during local Android builds.
config.maxWorkers = Math.min(config.maxWorkers, 2)
module.exports = config
