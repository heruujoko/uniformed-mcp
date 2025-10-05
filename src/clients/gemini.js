const BaseClientAdapter = require('./base');
const fs = require('fs').promises;
const path = require('path');

/**
 * Gemini client adapter
 * Handles Gemini-specific configuration format and file operations
 * Note: Gemini format to be determined based on research
 */
class GeminiAdapter extends BaseClientAdapter {
  constructor(pathResolver, backupManager) {
    super(pathResolver, backupManager);
  }

  /**
   * Get the configuration file path for Gemini
   * @returns {Promise<string>} Path to Gemini's configuration file
   */
  async getConfigPath() {
    return this.pathResolver.getGeminiPath();
  }

  /**
   * Read the existing Gemini configuration file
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
   * Write configuration to Gemini's configuration file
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
   * Transform unified configuration to Gemini's expected format
   * @param {Object} unifiedConfig - The unified configuration object
   * @returns {Object} Gemini-specific configuration format
   */
  transformConfig(unifiedConfig) {
    // TODO: Research Gemini's actual configuration format
    // For now, using a similar structure to Claude
    const geminiConfig = {
      mcpServers: {}
    };

    // Copy MCP servers from unified config
    if (unifiedConfig.mcpServers) {
      geminiConfig.mcpServers = { ...unifiedConfig.mcpServers };
    }

    return geminiConfig;
  }
}

module.exports = GeminiAdapter;