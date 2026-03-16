# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Node.js-based REST API testing framework for the Pago ecosystem, validating multiple services including Bills (invoice/payment processing), Pago (core payment services), RCA (Root Cause Analysis), and iPay services. The framework uses Mocha for test execution, Chai for assertions, AJV for JSON schema validation, and Mochawesome for HTML reporting.

## Essential Commands

### Environment Deployment

Environment configurations are stored in `test/config.{environment}.json` files and deployed to `test/.env`:

```bash
npm run deploy:stage_bcr    # Deploy stage BCR environment
npm run deploy:staging      # Deploy staging environment
npm run deploy:stage_salt   # Deploy stage Salt environment
npm run deploy:live         # Deploy live environment
```

### Running Tests

**2-step process (recommended for CI/CD and debugging):**
```bash
npm run deploy:staging      # Step 1: Deploy environment
npm run test:bills          # Step 2: Run tests
```

**Single test domains:**
```bash
npm run test:all     # Run all test domains
npm run test:bills   # Run Bills domain tests
npm run test:pago    # Run Pago domain tests
npm run test:rca     # Run RCA domain tests
npm run test:ipay    # Run iPay domain tests
```

**Combined environment + test commands:**
```bash
npm run test:bills:staging     # Deploy staging + run Bills tests
npm run test:pago:stage_bcr    # Deploy stage_bcr + run Pago tests
npm run test:all:staging       # Deploy staging + run all tests
```

**Direct execution with parameters:**
```bash
node ./test/src/main.js --group=bills --env=staging
node ./test/src/main.js --env=stage_bcr --deploy-only
```

### Test Reports

Reports are generated in the `reports/` directory after test execution:
- `test-report.html` - Interactive HTML report with detailed results
- `test-report.json` - JSON format for programmatic analysis

## Architecture and Code Organization

### Core Components

**Test Runner (`test/src/main.js`)**
- Orchestrates test execution with group-based filtering via `--group` flag
- Supports environment deployment via `--env` flag
- Accepts `--deploy-only` flag to deploy configuration without running tests
- Uses yargs for CLI argument parsing
- Configures Mocha with 10-second timeout and Mochawesome reporter
- Maintains test file arrays for each domain: `billsTestFiles`, `rcaTestFiles`, `pagoAppTestFiles`, `ipayAppTestFiles`

**Configuration Manager (`test/config.js`)**
- Loads environment variables from `test/.env` using dotenv
- Provides static methods to access configuration: `getHost()`, `getUsername()`, `getPassword()`, `getPagoAppHost()`, `getPagoAppUsername()`, `getPagoAppPassword()`, `getAppId()`
- Throws descriptive errors if required variables are missing

**API Clients (`test/src/utils/`)**
- `ApiHelper`: Generic HTTP client wrapper providing `get()`, `post()`, `put()`, `patch()`, `delete()` methods; includes `validateResponse()` for JSON schema validation using AJV
- `ApiSdkClient`: Axios client for SDK service with optional Basic auth or Appid header; uses request interceptor to inject `global.accessToken` via `X-Pago-Authorization` header for authenticated requests
- `ApiPagoAppClient`: Axios client for Pago App service; similar to ApiSdkClient but uses `Bearer` token in `Authorization` header

### Authentication Flow

1. Tests use `ApiSdkClient(true)` with Basic auth to call `/api/auth/token`
2. Response contains `accessToken` which is stored in `global.accessToken`
3. Subsequent requests use `ApiSdkClient()` (no auth flag) which automatically injects token via interceptor
4. Different services use different token header names:
   - SDK Service: `X-Pago-Authorization: {token}`
   - Pago App Service: `Authorization: Bearer {token}`

### Test Domain Organization

**Bills Domain (`test/src/bills/`)**
- `providers/` - Provider API tests (list providers, top scanned, types, top crawled, static data)
- `accounts/` - Account management and location tests
- `scan/` - Invoice scanning and OCR tests
- `subscriptions/` - Subscription management tests
- Commented out in main.js: `invoices/`, `notifications/`, `internal/`, `spotlight/`, `payments/`

**Pago Domain (`test/src/pago/`)**
- Account validation tests
- Authentication flows

**RCA Domain (`test/src/rca/`)**
- Authentication tests
- User address management (post/get addresses)
- Vehicle management (save/delete car)

**iPay Domain (`test/src/ipay/`)**
- Invoice entity payments validation

### Test Data and Schemas

**Test Data (`test/res/data/`)**
- Organized by domain: `bills/`, `pago/`, `rca/`
- Contains JSON request payloads for API calls
- Example: `bills/authBillsTokenRequest.json` for authentication

**JSON Schemas (`test/schema/`)**
- `sdk/` - Schemas for SDK service responses
- `pago/` - Schemas for Pago service responses
- Used with AJV to validate API response structure, types, and required fields
- Example: `sdkAuthResponse.json`, `sdkGetProvidersListResponse.json`

## Test Structure Pattern

All tests follow this structure:

```javascript
import { readFileSync } from 'fs';
import { join } from 'path';
import ApiHelper from '../../utils/apiHelper.js';
import { expect } from 'chai';
import ApiSdkClient from '../../utils/apiSdkClient.js';

describe('Test Suite Name', function() {
    it('should perform specific action', async function() {
        // 1. Create client (with/without auth)
        const sdkClient = new ApiSdkClient(true);
        const client = new ApiHelper(sdkClient);

        // 2. Load test data and schema
        const requestPath = join(process.cwd(), 'test/res/data/domain/request.json');
        const request = JSON.parse(readFileSync(requestPath, 'utf8'));
        const schemaPath = join(process.cwd(), 'test/schema/sdk/schema.json');
        const schema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        // 3. Make API call
        const response = await client.post('/api/endpoint', request);

        // 4. Assert response properties
        expect(response).to.have.property('error', false);

        // 5. Validate against schema
        const validationResult = client.validateResponse(schema, response);
        expect(validationResult).to.be.true;
    });
});
```

## Environment Configuration

The framework requires these variables in `test/.env`:

```bash
HOST=https://sdk.dev.cloud.pago.ro          # SDK service URL
SDK_USER=username                            # SDK basic auth username
SDK_PASSWORD=password                        # SDK basic auth password
APPID=app-id                                 # Application ID for SDK
PAGO_APP_HOST=https://stage.pago.cloud      # Pago App service URL
PAGO_APP_USER=username                       # Pago App username
PAGO_APP_PASS=password                       # Pago App password
```

Environment-specific configurations are maintained in `test/config.{environment}.json` files for: `stage_bcr`, `staging`, `stage_salt`, `live`.

## Key Technical Details

- **ES Modules**: Package uses `"type": "module"` - all imports must use `.js` extensions
- **Global Token Storage**: `global.accessToken` is used to share authentication tokens across tests
- **Request Interceptors**: Axios interceptors automatically inject authentication tokens based on whether client is for SDK or Pago App service
- **Schema Validation**: AJV validates all API responses against JSON schemas; validation errors are logged with property paths and messages
- **Test Timeout**: Default 10 seconds per test (configured in main.js Mocha setup)
- **Base URLs**: Clients use axios `baseURL` so endpoint paths in tests are relative

## Adding New Tests

1. Identify the target domain (bills, pago, rca, ipay)
2. Create test file in appropriate `test/src/{domain}/` subdirectory with `.test.js` suffix
3. Add test data payloads to `test/res/data/{domain}/`
4. Define JSON schemas in `test/schema/sdk/` or `test/schema/pago/`
5. Add test file path to appropriate array in `main.js` (e.g., `billsTestFiles`)
6. Follow the standard test structure pattern shown above
7. Run tests to verify: `npm run test:{domain}:staging`
