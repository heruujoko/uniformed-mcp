# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Uniformed MCP is a Node.js CLI tool that manages MCP (Model Context Protocol) server configurations across multiple AI clients (Claude Desktop, Gemini, etc.). It maintains a single source of truth configuration file (`uniformed-mcp.json`) and syncs it to client-specific formats and locations.

## Commands

### Development Commands
- `npm test` - Run Jest test suite
- `npm run lint` - Run ESLint on src/ directory
- `npm run build` - Run lint and tests (no actual build compilation)
- `npm start` - Run the CLI tool via bin/uniformed-mcp.js

### CLI Usage (when implemented)
- `npx uniformed-mcp sync` - Sync configuration to all enabled clients
- `npx uniformed-mcp sync --client=claude` - Sync only to specified client
- `npx uniformed-mcp validate` - Validate the unified configuration
- `npx uniformed-mcp info` - Display configuration and client paths

## Architecture

### Core Architecture Pattern
The system uses an **adapter pattern** where:
1. **Unified Config** (`uniformed-mcp.json`) serves as single source of truth
2. **Client Adapters** (`src/clients/`) transform and write to client-specific formats
3. **Path Resolver** (`src/utils/pathResolver.js`) handles platform-specific config paths
4. **Sync Engine** orchestrates the sync workflow with backup/merge logic

### Configuration Flow
```
uniformed-mcp.json
  → Config Reader & Validator
  → Sync Engine
  → Client Adapters (Claude, Gemini)
  → Client-specific config files
```

### Key Components

#### Client Adapters (`src/clients/`)
- **BaseClientAdapter** - Abstract base class defining the adapter contract
  - Must implement: `getConfigPath()`, `readExistingConfig()`, `writeConfig()`, `transformConfig()`
  - Provides: `isEnabled()`, `validatePath()`, `getDisplayName()`
- **ClaudeAdapter** - Transforms to Claude Desktop format `{mcpServers: {...}}`
- **GeminiAdapter** - Transforms to Gemini format (format TBD)

Each adapter is responsible for:
- Detecting platform-specific config paths (via PathResolver)
- Reading existing client configs
- Transforming unified config to client-specific format
- Writing config with proper directory creation

#### Path Resolution Strategy
- Check environment variables first (`CLAUDE_MCP_PATH`, `GEMINI_MCP_PATH`)
- Fall back to platform-specific defaults:
  - macOS: `~/Library/Application Support/Claude/claude_desktop_config.json`
  - Windows: `%APPDATA%\Claude\claude_desktop_config.json`
  - Linux: `~/.config/Claude/claude_desktop_config.json`

#### Backup & Merge Strategy
- **Before sync**: Create timestamped backup of existing config
- **Merge logic**: Combine new MCP servers with existing ones (not overwrite)
- **Conflict handling**: If merge conflict detected, restore backup and abort
- **Cleanup**: Maintain max 5 recent backups, remove old ones

### Configuration Format

#### Unified Config (`uniformed-mcp.json`)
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
  },
  "clients": {
    "claude": {"enabled": true},
    "gemini": {"enabled": true}
  }
}
```

#### Validation Schema
- `mcpServers` (required): Object with server configs
- Each server must have `command` (required), optional `args` array and `env` object
- `clients` (optional): Client enable/disable flags (defaults to enabled)

## Implementation Status

The codebase is in early development:
- ✅ Client adapter structure defined (BaseClientAdapter, ClaudeAdapter, GeminiAdapter)
- ⚠️ PathResolver exists but not implemented (empty file)
- ❌ CLI interface not yet implemented
- ❌ Sync engine not yet implemented
- ❌ Config reader/validator not yet implemented
- ❌ Backup manager not yet implemented
- ❌ Merge engine not yet implemented

When implementing missing components, follow the design patterns in `.kiro/specs/uniformed-mcp/design.md`.

## Testing Approach

- **Unit tests**: Test individual components (adapters, path resolver, merge engine, backup manager)
- **Integration tests**: Test end-to-end sync workflow, error recovery, multi-client sync
- Mock file system operations to avoid actual file changes during tests
- Use test fixtures for various configuration scenarios (valid, invalid, conflict cases)

## Git Commit Format

Use this commit message format:
```
[TASK-X] WIP: description
```

- `TASK-X` - The Kiro task identifier (e.g., TASK-1, TASK-2)
- Use `WIP:` prefix for work in progress
- Use plain description (no `WIP:`) when task is complete

Example:
- Work in progress: `[TASK-1] WIP: implement path resolver`
- Completed: `[TASK-1] implement path resolver`

## Important Notes

- All client adapters inherit from BaseClientAdapter (abstract class)
- PathResolver handles both default platform paths and environment variable overrides
- Sync operations must always create backups before modifying configs
- Merge logic preserves existing non-MCP settings in client configs
- Client name is derived from class name: `ClaudeAdapter` → `claude`
