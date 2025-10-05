const ConfigReader = require('../src/utils/configReader');
const ConfigValidator = require('../src/utils/configValidator');
const fs = require('fs').promises;
const path = require('path');

describe('ConfigReader', () => {
  let tempDir;
  let configPath;

  beforeEach(async () => {
    // Create a temporary directory for testing
    tempDir = await fs.mkdtemp(path.join(__dirname, 'test-config-'));
    configPath = path.join(tempDir, 'uniformed-mcp.json');
  });

  afterEach(async () => {
    // Clean up the temporary directory
    if (tempDir) {
      await fs.rm(tempDir, { recursive: true, force: true });
    }
  });

  test('should read valid configuration file', async () => {
    const validConfig = {
      mcpServers: {
        'test-server': {
          command: 'npx',
          args: ['-y', 'test-server'],
          env: {
            API_KEY: 'test-key'
          }
        }
      },
      clients: {
        claude: { enabled: true },
        gemini: { enabled: false }
      }
    };

    await fs.writeFile(configPath, JSON.stringify(validConfig));

    const configReader = new ConfigReader();
    const config = await configReader.readConfig(configPath);

    expect(config).toEqual(validConfig);
  });

  test('should throw error for non-existent file', async () => {
    const configReader = new ConfigReader();
    
    await expect(configReader.readConfig('non-existent.json')).rejects.toThrow(
      'Configuration file not found: non-existent.json'
    );
  });

  test('should throw error for invalid JSON', async () => {
    await fs.writeFile(configPath, '{"invalid": json}');

    const configReader = new ConfigReader();
    
    await expect(configReader.readConfig(configPath)).rejects.toThrow(
      'Invalid JSON in configuration file'
    );
  });

  test('should check if config file exists', async () => {
    const configReader = new ConfigReader();

    // Test with non-existent file
    const exists1 = await configReader.configExists('non-existent.json');
    expect(exists1).toBe(false);

    // Test with existing file
    await fs.writeFile(configPath, '{"test": true}');
    const exists2 = await configReader.configExists(configPath);
    expect(exists2).toBe(true);
  });

  test('should reject path traversal attempts', async () => {
    const configReader = new ConfigReader();

    await expect(configReader.readConfig('../../../../etc/passwd')).rejects.toThrow(
      'Security: Configuration file path must be within current directory or home directory'
    );
  });

  test('should reject absolute paths outside allowed directories', async () => {
    const configReader = new ConfigReader();

    await expect(configReader.readConfig('/etc/passwd')).rejects.toThrow(
      'Security: Configuration file path must be within current directory or home directory'
    );
  });

  test('should reject path traversal in configExists', async () => {
    const configReader = new ConfigReader();

    await expect(configReader.configExists('../../../../etc/passwd')).rejects.toThrow(
      'Security: Configuration file path must be within current directory or home directory'
    );
  });

  test('should allow paths within home directory', async () => {
    const configReader = new ConfigReader();
    const os = require('os');
    const homeConfigPath = path.join(os.homedir(), 'test-uniformed-mcp.json');

    // This should not throw security error (will throw file not found instead)
    await expect(configReader.readConfig(homeConfigPath)).rejects.toThrow(
      'Configuration file not found'
    );
  });

  test('should allow relative paths within current directory', async () => {
    const configReader = new ConfigReader();

    // Create config in a subdirectory
    const subDir = path.join(tempDir, 'subdir');
    await fs.mkdir(subDir, { recursive: true });
    const subConfigPath = path.join(subDir, 'config.json');
    await fs.writeFile(subConfigPath, JSON.stringify({ mcpServers: {} }));

    const config = await configReader.readConfig(subConfigPath);
    expect(config).toBeDefined();
  });
});

describe('ConfigValidator', () => {
  let validator;

  beforeEach(() => {
    validator = new ConfigValidator();
  });

  test('should validate valid configuration', () => {
    const validConfig = {
      mcpServers: {
        'test-server': {
          command: 'npx',
          args: ['-y', 'test-server'],
          env: {
            API_KEY: 'test-key'
          }
        }
      },
      clients: {
        claude: { enabled: true },
        gemini: { enabled: false }
      }
    };

    const result = validator.validate(validConfig);
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  test('should fail validation for missing mcpServers', () => {
    const invalidConfig = {
      clients: {
        claude: { enabled: true }
      }
    };

    const result = validator.validate(invalidConfig);
    expect(result.valid).toBe(false);
    expect(result.errors).toHaveLength(1);
    expect(result.errors[0].message).toContain('Missing required property: mcpServers');
  });

  test('should fail validation for invalid server configuration', () => {
    const invalidConfig = {
      mcpServers: {
        'test-server': {
          // Missing required command property
          args: ['-y', 'test-server']
        }
      }
    };

    const result = validator.validate(invalidConfig);
    expect(result.valid).toBe(false);
    expect(result.errors).toHaveLength(1);
    expect(result.errors[0].message).toContain('Missing required property: command');
  });

  test('should fail validation for unknown properties', () => {
    const invalidConfig = {
      mcpServers: {
        'test-server': {
          command: 'npx',
          unknownProperty: 'value'
        }
      }
    };

    const result = validator.validate(invalidConfig);
    expect(result.valid).toBe(false);
    expect(result.errors).toHaveLength(1);
    expect(result.errors[0].message).toContain('Unknown property: unknownProperty');
  });

  test('should validate with default values', () => {
    const configWithDefaults = {
      mcpServers: {
        'test-server': {
          command: 'npx'
        }
      }
      // clients property is optional and will default to enabled for both
    };

    const result = validator.validate(configWithDefaults);
    expect(result.valid).toBe(true);
  });

  test('should throw error when validateOrThrow is used with invalid config', () => {
    const invalidConfig = {
      clients: {
        claude: { enabled: true }
      }
    };

    expect(() => {
      validator.validateOrThrow(invalidConfig);
    }).toThrow('Configuration validation failed:');
  });
});