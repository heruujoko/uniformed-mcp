/**
 * Base client adapter interface for all AI client implementations
 * Provides common functionality and defines the contract for client-specific adapters
 */
class BaseClientAdapter {
  /**
   * @param {PathResolver} pathResolver - Path resolution utility
   * @param {BackupManager} backupManager - Backup management utility
   */
  constructor(pathResolver, backupManager) {
    if (this.constructor === BaseClientAdapter) {
      throw new Error('BaseClientAdapter is abstract and cannot be instantiated directly');
    }
    
    this.pathResolver = pathResolver;
    this.backupManager = backupManager;
    this.clientName = this.constructor.name.replace('Adapter', '').toLowerCase();
  }

  /**
   * Get the configuration file path for this client
   * @returns {Promise<string>} Path to the client's configuration file
   */
  async getConfigPath() {
    throw new Error('getConfigPath() must be implemented by subclass');
  }

  /**
   * Read the existing configuration file for this client
   * @returns {Promise<Object|null>} Existing configuration or null if file doesn't exist
   */
  async readExistingConfig() {
    throw new Error('readExistingConfig() must be implemented by subclass');
  }

  /**
   * Write configuration to the client's configuration file
   * @param {Object} config - Configuration object to write
   * @returns {Promise<void>}
   */
  async writeConfig(config) {
    throw new Error('writeConfig() must be implemented by subclass');
  }

  /**
   * Transform unified configuration to client-specific format
   * @param {Object} unifiedConfig - The unified configuration object
   * @returns {Object} Client-specific configuration format
   */
  transformConfig(unifiedConfig) {
    throw new Error('transformConfig() must be implemented by subclass');
  }

  /**
   * Check if this client is enabled in the unified configuration
   * @param {Object} unifiedConfig - The unified configuration object
   * @returns {boolean} True if client is enabled
   */
  isEnabled(unifiedConfig) {
    const clientConfig = unifiedConfig.clients?.[this.clientName];
    return clientConfig?.enabled !== false; // Default to true if not specified
  }

  /**
   * Validate that the client's configuration path is accessible
   * @returns {Promise<boolean>} True if path is accessible and writable
   */
  async validatePath() {
    try {
      const configPath = await this.getConfigPath();
      const fs = require('fs').promises;
      const path = require('path');
      
      // Check if directory exists and is writable
      const dir = path.dirname(configPath);
      await fs.access(dir, fs.constants.W_OK);
      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Get the display name for this client
   * @returns {string} Human-readable client name
   */
  getDisplayName() {
    return this.clientName.charAt(0).toUpperCase() + this.clientName.slice(1);
  }
}

module.exports = BaseClientAdapter;