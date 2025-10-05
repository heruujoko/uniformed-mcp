const fs = require('fs').promises;
const path = require('path');
const os = require('os');

/**
 * ConfigReader handles reading and parsing of the unified configuration file
 * Supports default configuration file discovery and proper error handling
 */
class ConfigReader {
  /**
   * Validate that the configuration file path is safe and within allowed directories
   * Prevents path traversal attacks
   * @private
   * @param {string} configPath - Path to validate
   * @throws {Error} If path is outside allowed directories
   */
  validateConfigPath(configPath) {
    if (!configPath) return;

    // Resolve to absolute path to detect traversal attempts
    const resolved = path.resolve(configPath);
    const cwd = process.cwd();
    const homeDir = os.homedir();

    // Allow paths within current working directory or user's home directory
    const isInCwd = resolved.startsWith(cwd);
    const isInHome = resolved.startsWith(homeDir);

    if (!isInCwd && !isInHome) {
      throw new Error(
        `Security: Configuration file path must be within current directory or home directory. ` +
        `Attempted path: ${configPath}`
      );
    }
  }

  /**
   * Read and parse the unified configuration file
   * @param {string} [configPath] - Optional path to configuration file; if not provided, looks for uniformed-mcp.json in current directory
   * @returns {Promise<Object>} Parsed configuration object
   */
  async readConfig(configPath) {
    const filePath = configPath || this.getDefaultConfigPath();

    // Validate path for security
    this.validateConfigPath(filePath);

    try {
      // Read and parse the configuration file (no need for separate access check)
      const configContent = await fs.readFile(filePath, 'utf8');
      const config = JSON.parse(configContent);

      return config;
    } catch (error) {
      if (error.code === 'ENOENT') {
        throw new Error(`Configuration file not found: ${filePath}. Create a uniformed-mcp.json file in your project directory.`);
      } else if (error instanceof SyntaxError) {
        throw new Error(`Invalid JSON in configuration file ${filePath}: ${error.message}`);
      } else {
        throw new Error(`Error reading configuration file ${filePath}: ${error.message}`);
      }
    }
  }

  /**
   * Get the default configuration file path (uniformed-mcp.json in current directory)
   * @returns {string} Path to default configuration file
   */
  getDefaultConfigPath() {
    return path.join(process.cwd(), 'uniformed-mcp.json');
  }

  /**
   * Check if a configuration file exists at the given path or default location
   * @param {string} [configPath] - Optional path to check; if not provided, checks default location
   * @returns {Promise<boolean>} True if configuration file exists
   */
  async configExists(configPath) {
    const filePath = configPath || this.getDefaultConfigPath();

    // Validate path for security
    this.validateConfigPath(filePath);

    try {
      await fs.access(filePath);
      return true;
    } catch (error) {
      return false;
    }
  }
}

module.exports = ConfigReader;