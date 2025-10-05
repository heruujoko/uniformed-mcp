const BaseClientAdapter = require('./base');
const fs = require('fs').promises;
const path = require('path');

/**
 * Claude Desktop client adapter
 * Handles Claude-specific configuration format and file operations
 */
class ClaudeAdapter extends BaseClientAdapter {
  constructor(pathResolver, backupManager) {
    super(pathResolver, backupManager);
  }

  /**
   * Get the configuration file path for Claude Desktop
   * @returns {Promise<string>} Path to Claude's configuration file
   */
  async getConfigPath() {
    return this.pathResolver.getClaudePath();
  }

  /**
   * Read the existing Claude configuration file
   * @returns {Promise<Object|null>} Existing configuration or null if file doesn't exist
   */
  async readExistingConfig() {
    try {
      const configPath = await this.getConfigPath();
      const configContent = await fs.readFile(configPath, 'utf8');
      return JSON.parse(configContent);
    } catch (error) {
      if (error.code === 'ENOENT') {
        return null; // File doesn't exist
      }
      throw error;
    }
  }

  /**
   * Write configuration to Claude's configuration file
   * @param {Object} config - Configuration object to write
   * @returns {Promise<void>}
   */
  async writeConfig(config) {
    const configPath = await this.getConfigPath();
    
    // Ensure directory exists
    const dir = path.dirname(configPath);
    await fs.mkdir(dir, { recursive: true });
    
    // Write configuration with proper formatting
    const configJson = JSON.stringify(config, null, 2);
    await fs.writeFile(configPath, configJson, 'utf8');
  }

  /**
   * Transform unified configuration to Claude's expected format
   * @param {Object} unifiedConfig - The unified configuration object
   * @returns {Object} Claude-specific configuration format
   */
  transformConfig(unifiedConfig) {
    // Claude expects a simple structure with just mcpServers
    const claudeConfig = {
      mcpServers: {}
    };

    // Copy MCP servers from unified config
    if (unifiedConfig.mcpServers) {
      claudeConfig.mcpServers = { ...unifiedConfig.mcpServers };
    }

    return claudeConfig;
  }
}

module.exports = ClaudeAdapter;