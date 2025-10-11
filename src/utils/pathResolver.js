const os = require('os');
const path = require('path');

/**
 * PathResolver handles detection and resolution of AI client configuration file paths
 * Supports both platform-specific default paths and environment variable overrides
 */
class PathResolver {
  /**
   * Get the configuration file path for Claude Desktop
   * Checks CLAUDE_MCP_PATH environment variable first, then falls back to platform defaults
   * @returns {string} Path to Claude's configuration file
   */
  getClaudePath() {
    // Check environment variable first
    if (process.env.CLAUDE_MCP_PATH) {
      return process.env.CLAUDE_MCP_PATH;
    }

    // Fall back to platform-specific default paths
    return this.getPlatformSpecificPath('claude');
  }

  /**
   * Get the configuration file path for Gemini
   * Checks GEMINI_MCP_PATH environment variable first, then falls back to platform defaults
   * @returns {string} Path to Gemini's configuration file
   */
  getGeminiPath() {
    // Check environment variable first
    if (process.env.GEMINI_MCP_PATH) {
      return process.env.GEMINI_MCP_PATH;
    }

    // Fall back to platform-specific default paths
    return this.getPlatformSpecificPath('gemini');
  }

  /**
   * Get platform-specific default configuration path for a client
   * @param {string} client - Client name ('claude' or 'gemini')
   * @returns {string} Platform-specific configuration file path
   */
  getPlatformSpecificPath(client) {
    const platform = os.platform();
    const homeDir = os.homedir();

    switch (client.toLowerCase()) {
      case 'claude':
        return this._getClaudeDefaultPath(platform, homeDir);
      case 'gemini':
        return this._getGeminiDefaultPath(platform, homeDir);
      default:
        throw new Error(`Unknown client: ${client}`);
    }
  }

  /**
   * Get Claude Desktop default configuration path based on platform
   * @private
   * @param {string} platform - OS platform (darwin, win32, linux)
   * @param {string} homeDir - User's home directory
   * @returns {string} Default Claude configuration path
   */
  _getClaudeDefaultPath(platform, homeDir) {
    switch (platform) {
      case 'darwin': // macOS
        return path.join(homeDir, 'Library', 'Application Support', 'Claude', 'claude_desktop_config.json');

      case 'win32': // Windows
        const appData = process.env.APPDATA || path.join(homeDir, 'AppData', 'Roaming');
        return path.join(appData, 'Claude', 'claude_desktop_config.json');

      case 'linux':
        return path.join(homeDir, '.config', 'Claude', 'claude_desktop_config.json');

      default:
        throw new Error(`Unsupported platform for Claude: ${platform}`);
    }
  }

  /**
   * Get Gemini default configuration path based on platform
   * @private
   * @param {string} platform - OS platform (darwin, win32, linux)
   * @param {string} homeDir - User's home directory
   * @returns {string} Default Gemini configuration path
   */
  _getGeminiDefaultPath(platform, homeDir) {
    // TODO: Update with actual Gemini paths when known
    // Using similar structure to Claude for now
    switch (platform) {
      case 'darwin': // macOS
        return path.join(homeDir, 'Library', 'Application Support', 'Gemini', 'gemini_config.json');

      case 'win32': // Windows
        const appData = process.env.APPDATA || path.join(homeDir, 'AppData', 'Roaming');
        return path.join(appData, 'Gemini', 'gemini_config.json');

      case 'linux':
        return path.join(homeDir, '.config', 'Gemini', 'gemini_config.json');

      default:
        throw new Error(`Unsupported platform for Gemini: ${platform}`);
    }
  }

  /**
   * Check if a custom path is being used for a client
   * @param {string} client - Client name ('claude' or 'gemini')
   * @returns {boolean} True if environment variable override is set
   */
  isUsingCustomPath(client) {
    switch (client.toLowerCase()) {
      case 'claude':
        return !!process.env.CLAUDE_MCP_PATH;
      case 'gemini':
        return !!process.env.GEMINI_MCP_PATH;
      default:
        return false;
    }
  }

  /**
   * Get the source of the path (either 'environment' or 'default')
   * @param {string} client - Client name ('claude' or 'gemini')
   * @returns {string} Path source ('environment' or 'default')
   */
  getPathSource(client) {
    return this.isUsingCustomPath(client) ? 'environment' : 'default';
  }
}

module.exports = PathResolver;
