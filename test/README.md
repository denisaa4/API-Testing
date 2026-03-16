# Environment Configuration Management

This directory contains environment-specific configuration files and deployment scripts for managing different deployment stages.

## Architecture

The new file-based configuration approach replaces the previous prefix-based SetParameters system with individual JSON config files per environment and integrated CLI argument handling.

### Config Files

- `config.stage_bcr.json` - Local development environment (localhost)
- `config.staging.json` - Staging environment 
- `config.stage_salt.json` - Pre-production testing environment
- `config.live.json` - Production environment

### Consolidated CLI Interface

`test/src/main.js` - Handles both `--group` (test selection) and `--env` (environment deployment) arguments in one place

## Usage

### Running Tests with Environment Selection

```bash
# Run all tests with staging environment
npm run test:all:staging

# Run bills tests with stage_bcr environment  
npm run test:bills:stage_bcr

# Run pago tests with stage_salt environment
npm run test:pago:stage_salt

# Run rca tests with live environment
npm run test:rca:live
```

### Manual Environment Deployment

```bash
# Deploy specific environment configuration and run tests
node test/src/main.js --env=staging --group=bills
node test/src/main.js --env=stage_bcr --group=all
node test/src/main.js --env=stage_salt --group=pago
node test/src/main.js --env=live --group=rca

# Or just deploy environment without running tests
node test/src/main.js --env=staging --group=bills --help
```

### Available Environments

- **stage_bcr**: Local development (localhost:3000, localhost:3001)
- **staging**: Current staging environment (sdk.dev.cloud.pago.ro, stage.pago.cloud)
- **stage_salt**: Pre-production testing (sdk.prelive.cloud.pago.ro, prelive.pago.cloud)
- **live**: Production environment (sdk.cloud.pago.ro, pago.cloud)

## Migration from SetParameters

The previous `SetParameters` class with prefixed environment variables has been replaced with this file-based approach. The existing `Config` class continues to work unchanged, reading from the deployed `.env` file.

### Before (SetParameters approach)
```javascript
import SetParameters from './SetParameters.js';
const host = SetParameters.getHostForStage('staging');
```

### After (File-based approach)
```bash
npm run deploy-config -- --env=staging
```
```javascript
import Config from './config.js';
const host = Config.getHost(); // Reads from deployed .env
```

## Benefits

- **Cleaner separation**: Each environment has its own config file
- **Explicit deployment**: Environment selection is explicit via CLI
- **Simpler code**: No complex prefix logic in application code
- **Better maintainability**: Easy to add/modify environment configurations
- **Backward compatibility**: Existing Config class usage unchanged
