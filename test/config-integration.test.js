const ConfigReader = require('../src/utils/configReader');
const ConfigValidator = require('../src/utils/configValidator');
const fs = require('fs').promises;
const path = require('path');

describe('Configuration Management Integration', () => {
  let tempDir;
  let configPath;

  beforeEach(async () => {
    // Create a temporary directory for testing
    tempDir = await fs.mkdtemp(path.join(__dirname, 'test-integration-'));
    configPath = path.join(tempDir, 'uniformed-mcp.json');
  });

  afterEach(async () => {
    // Clean up the temporary directory
    if (tempDir) {
      await fs.rm(tempDir, { recursive: true, force: true });
    }
  });

  test('should read, validate, and process a valid configuration', async () => {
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

    // Test reading the configuration
    const configReader = new ConfigReader();
    const config = await configReader.readConfig(configPath);
    
    // Test validating the configuration
    const configValidator = new ConfigValidator();
    const validationResult = configValidator.validate(config);
    
    expect(validationResult.valid).toBe(true);
    expect(validationResult.errors).toHaveLength(0);
    expect(config).toEqual(validConfig);
  });

  test('should detect and report validation errors properly', async () => {
    const invalidConfig = {
      // Missing required mcpServers property
      clients: {
        claude: { enabled: true }
      }
    };

    await fs.writeFile(configPath, JSON.stringify(invalidConfig));

    // Test reading the configuration
    const configReader = new ConfigReader();
    const config = await configReader.readConfig(configPath);
    
    // Test validating the configuration
    const configValidator = new ConfigValidator();
    const validationResult = configValidator.validate(config);
    
    expect(validationResult.valid).toBe(false);
    expect(validationResult.errors).toHaveLength(1);
    expect(validationResult.errors[0].message).toContain('Missing required property: mcpServers');
  });

  test('should validate and throw error for invalid configuration', async () => {
    const invalidConfig = {
      mcpServers: {
        'test-server': {
          // Missing required command property
          args: ['-y', 'test-server']
        }
      }
    };

    await fs.writeFile(configPath, JSON.stringify(invalidConfig));

    const configReader = new ConfigReader();
    const config = await configReader.readConfig(configPath);
    
    const configValidator = new ConfigValidator();
    
    expect(() => {
      configValidator.validateOrThrow(config);
    }).toThrow('Configuration validation failed:');
  });
});