# Design Document

## Overview

Uniformed MCP is a Node.js CLI tool that provides centralized management of MCP (Model Context Protocol) server configurations across multiple AI clients. The system maintains a single source of truth configuration file and intelligently syncs it to client-specific formats and locations, with robust backup and merge capabilities to ensure safe configuration management.

## Architecture

### High-Level Architecture

```mermaid
graph TB
    A[uniformed-mcp.json] --> B[Config Reader & Validator]
    B --> C[Sync Engine]
    C --> D[Client Adapters]
    D --> E[Claude Adapter]
    D --> F[Gemini Adapter]
    E --> G[Claude Config File]
    F --> H[Gemini Config File]
    
    I[CLI Interface] --> B
    I --> J[Info Command]
    I --> K[Validate Command]
    I --> L[Sync Command]
    
    M[Backup Manager] --> C
    N[Path Resolver] --> D
    O[Merge Engine] --> C
```

### Core Components

1. **CLI Interface**: Command-line entry point handling user commands
2. **Config Reader & Validator**: Parses and validates the unified configuration
3. **Sync Engine**: Orchestrates the synchronization process with backup and merge logic
4. **Client Adapters**: Handle client-specific configuration formatting and file operations
5. **Path Resolver**: Determines configuration file locations using defaults and environment variables
6. **Backup Manager**: Creates and manages configuration backups
7. **Merge Engine**: Handles intelligent merging of configurations with conflict detection

## Components and Interfaces

### CLI Interface (`src/cli.js`)

```javascript
// Main CLI entry point
class CLI {
  async run(args) {
    // Parse command and options
    // Route to appropriate handler
  }
  
  async sync(options) {
    // Handle sync command with optional client filter
  }
  
  async validate() {
    // Handle configuration validation
  }
  
  async info() {
    // Display configuration and client information
  }
}
```

### Configuration Management (`src/config/`)

```javascript
// Configuration reader and parser
class ConfigReader {
  async readConfig(configPath = './uniformed-mcp.json') {
    // Read and parse unified configuration
  }
  
  validateConfig(config) {
    // Validate configuration structure and required fields
  }
}

// Configuration validator with JSON schema
class ConfigValidator {
  validate(config) {
    // Validate against JSON schema
    // Return validation results with detailed errors
  }
}
```

### Client Adapters (`src/clients/`)

```javascript
// Base adapter interface
class BaseClientAdapter {
  constructor(pathResolver, backupManager) {
    this.pathResolver = pathResolver;
    this.backupManager = backupManager;
  }
  
  async getConfigPath() {
    // Get client-specific configuration path
  }
  
  async readExistingConfig() {
    // Read current client configuration
  }
  
  async writeConfig(config) {
    // Write configuration to client-specific format
  }
  
  transformConfig(unifiedConfig) {
    // Transform unified config to client-specific format
  }
}

// Claude Desktop adapter
class ClaudeAdapter extends BaseClientAdapter {
  transformConfig(unifiedConfig) {
    // Transform to Claude's expected format:
    // { "mcpServers": { ... } }
  }
}

// Gemini adapter  
class GeminiAdapter extends BaseClientAdapter {
  transformConfig(unifiedConfig) {
    // Transform to Gemini's expected format
    // (Format to be determined based on research)
  }
}
```

### Sync Engine (`src/sync/syncer.js`)

```javascript
class Syncer {
  constructor(configReader, clientAdapters, mergeEngine) {
    this.configReader = configReader;
    this.clientAdapters = clientAdapters;
    this.mergeEngine = mergeEngine;
  }
  
  async syncAll(unifiedConfig) {
    // Sync to all enabled clients
  }
  
  async syncClient(clientName, unifiedConfig) {
    // Sync to specific client with backup and merge logic
  }
  
  async performClientSync(adapter, unifiedConfig) {
    // 1. Create backup of existing config
    // 2. Read existing configuration
    // 3. Merge configurations
    // 4. Handle conflicts
    // 5. Write merged configuration
    // 6. Cleanup on success or restore on failure
  }
}
```

### Path Resolution (`src/utils/pathResolver.js`)

```javascript
class PathResolver {
  getClaudePath() {
    // Check CLAUDE_MCP_PATH environment variable first
    // Fall back to platform-specific default paths
  }
  
  getGeminiPath() {
    // Check GEMINI_MCP_PATH environment variable first
    // Fall back to platform-specific default paths
  }
  
  getPlatformSpecificPath(client) {
    // Return OS-specific default paths
  }
}
```

### Backup Management (`src/utils/backupManager.js`)

```javascript
class BackupManager {
  async createBackup(filePath) {
    // Create timestamped backup of configuration file
    // Return backup file path
  }
  
  async restoreBackup(backupPath, originalPath) {
    // Restore configuration from backup
  }
  
  async cleanupOldBackups(configPath, maxBackups = 5) {
    // Remove old backup files, keeping recent ones
  }
}
```

### Merge Engine (`src/utils/mergeEngine.js`)

```javascript
class MergeEngine {
  mergeConfigurations(existingConfig, newMcpServers) {
    // Intelligently merge MCP servers
    // Preserve non-MCP settings
    // Detect and report conflicts
  }
  
  detectConflicts(existing, incoming) {
    // Identify configuration conflicts
    // Return conflict details
  }
}
```

## Data Models

### Unified Configuration Format

```json
{
  "mcpServers": {
    "server-name": {
      "command": "npx",
      "args": ["-y", "server-package"],
      "env": {
        "API_KEY": "value",
        "CUSTOM_VAR": "value"
      }
    }
  },
  "clients": {
    "claude": {
      "enabled": true
    },
    "gemini": {
      "enabled": true
    }
  }
}
```

### Claude Desktop Configuration Format

```json
{
  "mcpServers": {
    "server-name": {
      "command": "npx",
      "args": ["-y", "server-package"],
      "env": {
        "API_KEY": "value"
      }
    }
  }
}
```

### Configuration Schema

```javascript
const configSchema = {
  type: "object",
  required: ["mcpServers"],
  properties: {
    mcpServers: {
      type: "object",
      patternProperties: {
        "^[a-zA-Z0-9-_]+$": {
          type: "object",
          required: ["command"],
          properties: {
            command: { type: "string" },
            args: {
              type: "array",
              items: { type: "string" }
            },
            env: {
              type: "object",
              patternProperties: {
                "^[A-Z_]+$": { type: "string" }
              }
            }
          }
        }
      }
    },
    clients: {
      type: "object",
      properties: {
        claude: {
          type: "object",
          properties: {
            enabled: { type: "boolean" }
          }
        },
        gemini: {
          type: "object", 
          properties: {
            enabled: { type: "boolean" }
          }
        }
      }
    }
  }
};
```

## Error Handling

### Error Categories

1. **Configuration Errors**
   - Invalid JSON syntax
   - Missing required fields
   - Invalid server configurations

2. **File System Errors**
   - Permission denied
   - File not found
   - Disk space issues

3. **Merge Conflicts**
   - Conflicting server definitions
   - Incompatible configuration structures

4. **Client Detection Errors**
   - Client not installed
   - Custom path not accessible

### Error Handling Strategy

```javascript
class ErrorHandler {
  static handle(error, context) {
    switch (error.type) {
      case 'CONFIG_VALIDATION':
        return this.handleConfigError(error);
      case 'FILE_SYSTEM':
        return this.handleFileSystemError(error);
      case 'MERGE_CONFLICT':
        return this.handleMergeConflict(error);
      case 'CLIENT_DETECTION':
        return this.handleClientError(error);
      default:
        return this.handleUnknownError(error);
    }
  }
  
  static async handleMergeConflict(error) {
    // Restore backup automatically
    // Provide detailed conflict information
    // Suggest resolution steps
  }
}
```

## Testing Strategy

### Unit Testing

- **Configuration Reader**: Test parsing and validation of various configuration formats
- **Client Adapters**: Test configuration transformation for each client
- **Path Resolver**: Test path resolution across different platforms and environment variables
- **Merge Engine**: Test merge logic with various conflict scenarios
- **Backup Manager**: Test backup creation, restoration, and cleanup

### Integration Testing

- **End-to-End Sync**: Test complete sync workflow from unified config to client files
- **Error Recovery**: Test backup restoration when sync fails
- **Multi-Client Sync**: Test syncing to multiple clients simultaneously
- **Environment Variable Override**: Test custom path resolution

### Test Data

```javascript
// Sample test configurations
const testConfigs = {
  valid: {
    mcpServers: {
      "test-server": {
        command: "npx",
        args: ["-y", "test-package"],
        env: { "API_KEY": "test" }
      }
    },
    clients: {
      claude: { enabled: true },
      gemini: { enabled: false }
    }
  },
  
  invalid: {
    mcpServers: {
      "invalid-server": {
        // Missing required 'command' field
        args: ["test"]
      }
    }
  }
};
```

### Mock Strategy

- Mock file system operations for testing without actual file changes
- Mock client detection to test various installation scenarios
- Mock environment variables for path resolution testing
- Mock backup operations to test error recovery scenarios

## Security Considerations

1. **File Permissions**: Validate write permissions before attempting configuration updates
2. **Path Validation**: Sanitize and validate all file paths to prevent directory traversal
3. **Backup Security**: Ensure backup files maintain appropriate permissions
4. **Environment Variables**: Validate custom paths from environment variables
5. **Configuration Validation**: Strictly validate all configuration inputs to prevent injection attacks

## Performance Considerations

1. **Lazy Loading**: Load client adapters only when needed
2. **Concurrent Sync**: Sync multiple clients in parallel when possible
3. **Backup Cleanup**: Implement efficient cleanup of old backup files
4. **Configuration Caching**: Cache parsed configurations to avoid repeated parsing
5. **File Watching**: Consider future implementation of file watching for auto-sync

## Deployment and Distribution

### NPM Package Structure

```
uniformed-mcp/
├── package.json
├── README.md
├── LICENSE
├── bin/
│   └── uniformed-mcp.js
├── src/
│   ├── cli.js
│   ├── config/
│   │   ├── reader.js
│   │   └── validator.js
│   ├── clients/
│   │   ├── base.js
│   │   ├── claude.js
│   │   └── gemini.js
│   ├── sync/
│   │   └── syncer.js
│   └── utils/
│       ├── pathResolver.js
│       ├── backupManager.js
│       ├── mergeEngine.js
│       └── errorHandler.js
├── templates/
│   └── uniformed-mcp.json
└── test/
    ├── unit/
    ├── integration/
    └── fixtures/
```

### Package.json Configuration

```json
{
  "name": "uniformed-mcp",
  "version": "1.0.0",
  "description": "Unified MCP configuration manager for multiple AI clients",
  "main": "src/cli.js",
  "bin": {
    "uniformed-mcp": "bin/uniformed-mcp.js"
  },
  "scripts": {
    "test": "jest",
    "lint": "eslint src/",
    "build": "npm run lint && npm run test"
  },
  "dependencies": {
    "commander": "^9.0.0",
    "ajv": "^8.0.0",
    "chalk": "^5.0.0"
  },
  "devDependencies": {
    "jest": "^29.0.0",
    "eslint": "^8.0.0"
  }
}
```