---
name: test-writer
description: |
  Write and generate API tests for Pago ecosystem services (Bills, Pago, RCA, iPay).
  Use when: writing new tests, creating test files, adding test coverage, implementing
  test patterns, generating test data, creating JSON schemas, or reviewing test structure.
  Covers authentication flows, schema validation, error handling, and browser automation.
user-invocable: true
---

# Test Writer Skill for Pago API Testing Framework

Generate comprehensive API tests following established patterns and conventions for the Pago ecosystem.

## Quick Reference

| Domain | Service | Auth Header | Test Location |
|--------|---------|-------------|---------------|
| bills | SDK | `X-Pago-Authorization` | `test/src/bills/` |
| rca | SDK | `X-Pago-Authorization` | `test/src/rca/` |
| pago | Pago App | `Authorization: Bearer` | `test/src/pago/` |
| ipay | Pago App | `Authorization: Bearer` | `test/src/ipay/` |

## Essential Patterns

### 1. Test File Structure (Always Follow)

```javascript
import { readFileSync } from 'fs';
import { join } from 'path';
import ApiHelper from '../../utils/apiHelper.js';
import { expect } from 'chai';
import ApiClient from '../../utils/apiClient.js';

let sdkClient;
let client;

describe('Check {feature} rest api validation tests', function() {
    // ALWAYS start with authentication
    it('should login and get token', async function() {
        sdkClient = new ApiClient(true); // true = Basic auth
        client = new ApiHelper(sdkClient);

        const authTokenRequestPath = join(process.cwd(), 'test/res/data/{domain}/auth{Domain}TokenRequest.json');
        const authTokenRequest = JSON.parse(readFileSync(authTokenRequestPath, 'utf8'));
        const schemaPath = join(process.cwd(), 'test/schema/sdk/sdkAuthResponse.json');
        const authResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.post(`${sdkClient.host}/api/auth/token`, authTokenRequest);
            expect(response).to.have.property('accessToken');
            global.accessToken = response.accessToken;

            const validationResult = client.validateResponse(authResponseSchema, response);
            expect(validationResult).to.be.true;
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error during authentication: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });

    // Subsequent tests use token automatically
    it('should {action description}', async function() {
        sdkClient = new ApiClient(); // No auth = uses stored token
        client = new ApiHelper(sdkClient);

        const schemaPath = join(process.cwd(), 'test/schema/sdk/{schemaName}.json');
        const responseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.get(`${sdkClient.host}/{endpoint}`, {});
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);

            const validationResult = client.validateResponse(responseSchema, response);
            expect(validationResult).to.be.true;
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error {action}: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });
});
```

### 2. Client Instantiation Rules

| Scenario | Code | When to Use |
|----------|------|-------------|
| Auth request | `new ApiClient(true)` | First test - getting token |
| Authenticated request | `new ApiClient()` | All subsequent tests |

### 3. HTTP Methods

```javascript
// GET
const response = await client.get(`${sdkClient.host}/endpoint`, {});

// POST (JSON body - default)
const response = await client.post(`${sdkClient.host}/endpoint`, requestBody);

// POST (form-urlencoded - for Pago App auth)
const response = await client.post(`${sdkClient.host}/endpoint`, requestBody, true);

// PATCH
const response = await client.patch(`${sdkClient.host}/endpoint/${id}`, requestBody);

// PUT
const response = await client.put(`${sdkClient.host}/endpoint/${id}`, requestBody);

// DELETE (with optional body)
const response = await client.delete(`${sdkClient.host}/endpoint/${id}`, {}, optionalBody);
```

### 4. Standard Assertions

```javascript
// Always include these for API responses
expect(response).to.be.an('object');
expect(response).to.have.property('error', false);

// For arrays
expect(response.data).to.be.an('array');
expect(response.data).to.have.length.greaterThan(0, 'List should not be empty');

// ALWAYS validate against schema
const validationResult = client.validateResponse(schema, response);
expect(validationResult).to.be.true;
```

### 5. Global State for Test Chaining

```javascript
// Store IDs for subsequent tests
global.accessToken = response.accessToken;
global.resourceId = response.data.id;
global.locationId = response.data.locationId;

// Use in later tests
const response = await client.get(`${sdkClient.host}/resource/${global.resourceId}`, {});
```

## File Locations

| Type | Path Pattern |
|------|--------------|
| Test file | `test/src/{domain}/{feature}/check{Feature}ApisFlow.test.js` |
| Request data | `test/res/data/{domain}/{requestName}Request.json` |
| Response schema | `test/schema/sdk/sdk{EntityOrAction}Response.json` |

## Naming Conventions

- **Test files**: `check{Feature}ApisFlow.test.js` or `{action}{Entity}.test.js`
- **Describe blocks**: `'Check {feature} rest api validation tests'`
- **Test cases**: `'should {action in present tense}'`
- **Request files**: `{actionOrFeature}Request.json`
- **Schemas**: `sdk{EntityOrAction}Response.json`

## Registration in main.js

After creating a test file, add it to the appropriate array in `test/src/main.js`:

```javascript
const billsTestFiles = [
    // ... existing files
    join(process.cwd(), 'test/src/bills/{feature}/check{Feature}ApisFlow.test.js'),
];
```

## Checklist for New Tests

1. [ ] Create test file in `test/src/{domain}/{feature}/`
2. [ ] Create request JSON in `test/res/data/{domain}/`
3. [ ] Create response schema in `test/schema/sdk/`
4. [ ] Start with authentication test
5. [ ] Use `ApiClient(true)` for auth, `ApiClient()` for subsequent
6. [ ] Include schema validation for ALL responses
7. [ ] Use standard try-catch error handling
8. [ ] Store IDs in `global.*` for dependent tests
9. [ ] Register test file in main.js arrays
10. [ ] Run and verify: `npm run test:{domain}:{env}`

## Additional Resources

For detailed reference documentation, see:
- [patterns-reference.md](patterns-reference.md) - Complete API patterns, auth flows, browser automation
- [schemas-reference.md](schemas-reference.md) - JSON schema patterns and examples

## Running Tests

```bash
# Deploy environment first
npm run deploy:staging
npm run deploy:stage_bcr

# Run by domain
npm run test:bills
npm run test:pago
npm run test:rca
npm run test:ipay

# Combined deploy + test
npm run test:bills:staging
```
