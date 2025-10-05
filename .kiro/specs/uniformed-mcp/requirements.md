# Requirements Document

## Introduction

Uniformed MCP is a unified MCP (Model Context Protocol) configuration manager that maintains a single source of truth for MCP server configurations and automatically syncs them across multiple AI clients. The tool eliminates the maintenance overhead of managing separate configuration files for different AI clients by providing a centralized configuration system with client-specific format handling.

## Requirements

### Requirement 1

**User Story:** As a developer using multiple AI clients, I want to maintain a single MCP configuration file, so that I don't have to manually update multiple client-specific configuration files.

#### Acceptance Criteria

1. WHEN I create a `uniformed-mcp.json` file THEN the system SHALL accept a standardized configuration format
2. WHEN I define MCP servers in the configuration THEN the system SHALL store server definitions with command, args, and environment variables
3. WHEN I specify client preferences THEN the system SHALL allow enabling/disabling sync for individual clients

### Requirement 2

**User Story:** As a developer, I want to sync my MCP configuration to all supported AI clients with a single command, so that all my clients have consistent MCP server access.

#### Acceptance Criteria

1. WHEN I run `npx uniformed-mcp sync` THEN the system SHALL sync configuration to all enabled clients
2. WHEN I run `npx uniformed-mcp sync --client=claude` THEN the system SHALL sync only to the specified client
3. WHEN syncing fails for a client THEN the system SHALL provide clear error messages and continue with other clients
4. WHEN syncing completes THEN the system SHALL log all sync operations for debugging

### Requirement 3

**User Story:** As a developer, I want the tool to automatically detect where each AI client stores its configuration, so that I don't need to manually specify file paths.

#### Acceptance Criteria

1. WHEN syncing to Claude Desktop THEN the system SHALL automatically locate the config file at the platform-specific path
2. WHEN running on macOS THEN the system SHALL use `~/Library/Application Support/Claude/claude_desktop_config.json` for Claude
3. WHEN running on Windows THEN the system SHALL use `%APPDATA%\Claude\claude_desktop_config.json` for Claude
4. WHEN running on Linux THEN the system SHALL use `~/.config/Claude/claude_desktop_config.json` for Claude
5. WHEN syncing to Gemini THEN the system SHALL locate the appropriate configuration file for the platform

### Requirement 12

**User Story:** As a developer, I want to customize the MCP configuration file paths through environment variables, so that I can use non-standard installation locations or custom setups.

#### Acceptance Criteria

1. WHEN the `CLAUDE_MCP_PATH` environment variable is set THEN the system SHALL use that path instead of the default Claude configuration location
2. WHEN the `GEMINI_MCP_PATH` environment variable is set THEN the system SHALL use that path instead of the default Gemini configuration location
3. WHEN custom paths are used THEN the system SHALL validate that the specified paths are accessible and writable
4. WHEN both default detection and custom paths are available THEN the system SHALL prioritize the environment variable paths
5. WHEN displaying info THEN the system SHALL indicate whether default or custom paths are being used for each client

### Requirement 4

**User Story:** As a developer, I want to validate my MCP configuration before syncing, so that I can catch errors early and avoid breaking my AI client setups.

#### Acceptance Criteria

1. WHEN I run `npx uniformed-mcp validate` THEN the system SHALL check the configuration file syntax and structure
2. WHEN validation finds errors THEN the system SHALL provide specific error messages with line numbers and descriptions
3. WHEN validation passes THEN the system SHALL confirm the configuration is valid
4. WHEN required fields are missing THEN the system SHALL identify which fields need to be added

### Requirement 5

**User Story:** As a developer, I want to see information about my current configuration and client paths, so that I can troubleshoot sync issues and verify setup.

#### Acceptance Criteria

1. WHEN I run `npx uniformed-mcp info` THEN the system SHALL display the current configuration file location
2. WHEN displaying info THEN the system SHALL show detected client installation paths
3. WHEN displaying info THEN the system SHALL indicate which clients are enabled for sync
4. WHEN a client is not detected THEN the system SHALL clearly indicate the client is not installed

### Requirement 6

**User Story:** As a developer, I want the sync process to preserve existing client-specific settings, so that my custom configurations aren't lost during sync.

#### Acceptance Criteria

1. WHEN syncing to a client with existing configuration THEN the system SHALL preserve non-MCP settings
2. WHEN updating MCP servers THEN the system SHALL only modify the MCP-related sections
3. WHEN a client config file doesn't exist THEN the system SHALL create a new file with the MCP configuration
4. WHEN backing up is needed THEN the system SHALL create backup copies before making changes

### Requirement 7

**User Story:** As a developer, I want the tool to handle client-specific configuration formats, so that each AI client receives properly formatted configuration data.

#### Acceptance Criteria

1. WHEN syncing to Claude Desktop THEN the system SHALL format the configuration according to Claude's expected JSON structure
2. WHEN syncing to Gemini THEN the system SHALL format the configuration according to Gemini's expected structure
3. WHEN a client requires specific field mappings THEN the system SHALL transform the unified config appropriately
4. WHEN a client doesn't support certain features THEN the system SHALL omit unsupported configuration options

### Requirement 8

**User Story:** As a developer, I want automatic backup of existing configurations before any updates, so that I can recover if something goes wrong during sync.

#### Acceptance Criteria

1. WHEN syncing to any client THEN the system SHALL create a backup of the existing configuration file before making changes
2. WHEN a backup is created THEN the system SHALL use a timestamp-based naming convention for backup files
3. WHEN multiple backups exist THEN the system SHALL maintain a reasonable number of recent backups and clean up old ones
4. WHEN sync fails THEN the system SHALL automatically restore the backup to return to the previous state

### Requirement 9

**User Story:** As a developer, I want the sync process to use merge logic rather than overwrite logic, so that my existing MCP servers and client settings are preserved and combined with new ones.

#### Acceptance Criteria

1. WHEN syncing MCP servers THEN the system SHALL merge new server definitions with existing ones
2. WHEN a server with the same name exists THEN the system SHALL update the existing server configuration
3. WHEN merging configurations THEN the system SHALL preserve all non-MCP client-specific settings
4. WHEN adding new MCP servers THEN the system SHALL append them to the existing MCP server list

### Requirement 10

**User Story:** As a developer, I want the system to handle merge conflicts safely, so that my configurations are never left in a broken state.

#### Acceptance Criteria

1. WHEN a merge conflict is detected THEN the system SHALL cancel the merge operation immediately
2. WHEN canceling a merge THEN the system SHALL automatically restore the backup configuration
3. WHEN a conflict occurs THEN the system SHALL provide detailed information about what caused the conflict
4. WHEN conflicts are resolved THEN the system SHALL allow the user to retry the sync operation

### Requirement 11

**User Story:** As a developer, I want comprehensive error handling and logging, so that I can diagnose and resolve sync issues quickly.

#### Acceptance Criteria

1. WHEN file system errors occur THEN the system SHALL provide clear error messages with suggested solutions
2. WHEN permission errors occur THEN the system SHALL indicate the specific files that need permission changes
3. WHEN configuration parsing fails THEN the system SHALL show the exact location and nature of the parsing error
4. WHEN sync operations complete THEN the system SHALL log successful operations with timestamps