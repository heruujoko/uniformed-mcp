const Ajv = require('ajv');
const addFormats = require('ajv-formats');

/**
 * ConfigValidator handles validation of the unified configuration file using JSON Schema
 * Provides detailed validation error reporting
 */
class ConfigValidator {
  constructor() {
    // Initialize AJV (Another JSON Schema Validator) with formats support
    this.ajv = new Ajv({ allErrors: true, verbose: true });
    addFormats(this.ajv);
    
    // Compile the schema for validation
    this.compileSchema();
  }

  /**
   * Compile the JSON schema for validation
   * @private
   */
  compileSchema() {
    this.schema = {
      type: 'object',
      properties: {
        mcpServers: {
          type: 'object',
          additionalProperties: {
            type: 'object',
            properties: {
              command: {
                type: 'string',
                description: 'The command to execute the MCP server'
              },
              args: {
                type: 'array',
                items: {
                  type: 'string'
                },
                description: 'Optional arguments for the command',
                default: []
              },
              env: {
                type: 'object',
                additionalProperties: {
                  type: 'string'
                },
                description: 'Optional environment variables for the server',
                default: {}
              }
            },
            required: ['command'],
            additionalProperties: false
          },
          description: 'Collection of MCP server configurations'
        },
        clients: {
          type: 'object',
          properties: {
            claude: {
              type: 'object',
              properties: {
                enabled: {
                  type: 'boolean',
                  description: 'Whether Claude client is enabled',
                  default: true
                }
              },
              additionalProperties: false
            },
            gemini: {
              type: 'object',
              properties: {
                enabled: {
                  type: 'boolean',
                  description: 'Whether Gemini client is enabled',
                  default: true
                }
              },
              additionalProperties: false
            }
          },
          description: 'Client-specific configuration and enablement flags',
          default: {
            claude: { enabled: true },
            gemini: { enabled: true }
          }
        }
      },
      required: ['mcpServers'],
      additionalProperties: false
    };
    
    this.validateFn = this.ajv.compile(this.schema);
  }

  /**
   * Validate the configuration object against the schema
   * @param {Object} config - The configuration object to validate
   * @returns {Object} Validation result with valid flag and errors array
   */
  validate(config) {
    const valid = this.validateFn(config);
    const errors = valid ? [] : this.formatErrors(this.validateFn.errors);
    
    return {
      valid,
      errors
    };
  }

  /**
   * Format validation errors into a more user-friendly format
   * @private
   * @param {Array} errors - Raw AJV validation errors
   * @returns {Array} Formatted error messages
   */
  formatErrors(errors) {
    if (!errors) return [];
    
    return errors.map(error => {
      // Extract data path and create more user-friendly message
      const path = error.instancePath || error.dataPath || 'root';
      const field = path ? path.replace(/^\//, '').replace(/\//g, '.') : 'root';
      const message = this.humanizeError(error);
      
      return {
        path: field,
        message: message,
        params: error.params
      };
    });
  }

  /**
   * Convert AJV error object to human-readable message
   * @private
   * @param {Object} error - AJV error object
   * @returns {string} Human-readable error message
   */
  humanizeError(error) {
    switch (error.keyword) {
      case 'required':
        return `Missing required property: ${error.params.missingProperty}`;
      case 'type':
        return `Invalid type: expected ${error.params.type}, got ${typeof error.data}`;
      case 'additionalProperties':
        return `Unknown property: ${error.params.additionalProperty} is not allowed`;
      case 'enum':
        return `Invalid value: must be one of [${error.params.allowedValues.join(', ')}]`;
      default:
        return `${error.message} at ${error.instancePath || error.dataPath || 'root'}`;
    }
  }

  /**
   * Validate and throw error if config is invalid
   * @param {Object} config - The configuration object to validate
   * @throws {Error} If configuration is invalid
   */
  validateOrThrow(config) {
    const result = this.validate(config);
    
    if (!result.valid) {
      const errorMessages = result.errors.map(err => 
        err.path !== 'root' ? `${err.path}: ${err.message}` : err.message
      );
      throw new Error(`Configuration validation failed:\n${errorMessages.join('\n')}`);
    }
  }
}

module.exports = ConfigValidator;