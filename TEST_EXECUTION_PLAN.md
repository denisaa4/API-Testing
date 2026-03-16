# Test Execution Plan

This document provides instructions for running the API test suite against your environments.

## Prerequisites

- Node.js 18+
- npm dependencies installed (`npm install`)
- Network access to staging environments

## Quick Start

```bash
# Install dependencies
npm install

# Run a specific domain against staging
node ./test/src/main.js --group=<domain> --env=<environment>
```

## Available Domains

| Domain | Description | Config Type |
|--------|-------------|-------------|
| `bills` | Invoice/payment processing | sdk.* |
| `rca` | Vehicle insurance (RCA) | sdk.* |
| `pago` | Core Pago app services | pago.* |
| `payment` | Payment processing | pago.* |
| `insurance` | House/travel insurance | sdk.* |
| `vignette` | Road vignette management | sdk.* |
| `pos` | POS terminal operations | sdk.* |
| `ecommerce` | E-commerce order management | sdk.* |
| `uaa` | User authentication/profile | sdk.* |
| `ipay` | Invoice payments (browser) | pago.* |
| `warmup` | Health check tests | any |

## Available Environments

| Environment | Host | Use Case |
|-------------|------|----------|
| `pago.staging` | stage.pago.cloud | Pago app staging |
| `pago.stage_bcr` | stage.pago.cloud | BCR-specific staging |
| `pago.stage_salt` | stage.pago.cloud | Salt-specific staging |
| `pago.live` | pago.cloud | Production (use carefully) |
| `sdk.staging` | sdk.staging.pago.ro | SDK partner staging |
| `sdk.stage_bcr` | sdk.stage_bcr.pago.ro | SDK BCR staging |
| `sdk.stage_salt` | sdk.stage_salt.pago.ro | SDK Salt staging |
| `sdk.live` | sdk.pago.ro | SDK Production |

## Running Tests

### New/Fixed Domains (Priority)

```bash
# Ecommerce - order details and status
node ./test/src/main.js --group=ecommerce --env=sdk.staging

# UAA - user profile and registration
node ./test/src/main.js --group=uaa --env=sdk.staging

# POS - account management, enrolment, flows
node ./test/src/main.js --group=pos --env=sdk.staging

# Vignette - road vignette CRUD
node ./test/src/main.js --group=vignette --env=sdk.staging

# Insurance - houses, cessions, travel
node ./test/src/main.js --group=insurance --env=sdk.staging
```

### Existing Domains

```bash
# Bills - providers, accounts, invoices, scan
node ./test/src/main.js --group=bills --env=sdk.staging

# RCA - cars, expiries, offers, static data
node ./test/src/main.js --group=rca --env=sdk.staging

# Pago - accounts, cards, transactions
node ./test/src/main.js --group=pago --env=pago.staging

# Payment - authorization, sale, cards, status
node ./test/src/main.js --group=payment --env=pago.staging
```

### Run All Tests

```bash
# Deploy environment first, then run all groups sequentially
node ./test/src/main.js --env=sdk.staging --deploy-only

node ./test/src/main.js --group=bills
node ./test/src/main.js --group=rca
node ./test/src/main.js --group=ecommerce
node ./test/src/main.js --group=uaa
node ./test/src/main.js --group=pos
node ./test/src/main.js --group=vignette
node ./test/src/main.js --group=insurance
```

## Environment Variables for Data-Dependent Tests

Some tests require specific test data. Set these environment variables before running:

### Ecommerce Tests
```bash
export TEST_ORDER_UUID="<valid-order-uuid>"    # For order-details test
export TEST_ORDER_ID="<valid-order-id>"        # For order-status test
```

### POS Tests
```bash
export POS_UUID="<valid-pos-uuid>"             # Required for account tests
export TEST_PROVIDER_URI="enel"                # Provider URI (default: enel)
export ALLOW_POS_2FA_TEST=true                 # Enable 2FA test (destructive)
export ALLOW_POS_VALIDATE_TEST=true            # Enable validation test (destructive)
```

### UAA Tests
```bash
export ALLOW_USER_REGISTRATION=true            # Enable user creation test
```

## Test Reports

Reports are generated in the `reports/` directory:

```bash
# HTML report (interactive)
open reports/test-report-<group>-<timestamp>.html

# JSON report (programmatic)
cat reports/test-report-<group>-<timestamp>.json

# Execution log
cat reports/test-execution.log
```

## Troubleshooting

### Authentication Failures
- Verify credentials in `test/config.<environment>.json`
- Check if access token is being stored in `global.accessToken`
- Ensure the first test in each suite is the authentication test

### Schema Validation Failures
- Check `test/schema/` for the relevant schema file
- Verify response structure matches DTO specification
- Look for nullable fields that should allow `null`

### Skipped Tests
- Tests skip when required environment variables are missing
- Check the test file for `this.skip()` conditions
- Set required env vars as documented above

### Network Errors
- Verify VPN/network access to staging environment
- Check if host is reachable: `curl -I https://<host>/`
- Verify no proxy interference

## Test Coverage Summary

| Domain | Endpoints Covered | Status |
|--------|------------------|--------|
| Bills | 8+ endpoints | Stable |
| RCA | 10+ endpoints | Stable |
| Payment | 15+ endpoints | Stable |
| Pago-Pay | 8+ endpoints | Stable |
| Insurance | 11 endpoints | New |
| Vignette | 5 endpoints | New |
| POS | 8 endpoints | Fixed |
| Subscriptions | 3 endpoints | Stable |
| Ecommerce | 2 endpoints | Fixed |
| UAA | 3 endpoints | Fixed |

## Recent Changes (2026-01-18)

### Critical Fixes
1. **Ecommerce**: Rewrote for correct endpoints (`/sdk/ecommerce/order-details/{uuid}`, `/sdk/ecommerce/status/{id}`)
2. **UAA**: Fixed URL prefix (`/uaa/` instead of `/sdk/uaa/`)
3. **POS**: Complete rewrite for `/pos_v1_1/` endpoints (was incorrectly using `/sdk/pos/`)

### Files Modified
- `test/src/ecommerce/checkEcommerceApisFlow.test.js`
- `test/src/uaa/checkUaaApisFlow.test.js`
- `test/src/pos/account/checkPosAccountApisFlow.test.js` (new)
- `test/src/pos/enrolment/checkPosEnrolmentApisFlow.test.js` (new)
- `test/src/pos/flows/checkPosFlowsApisFlow.test.js` (new)
- `test/src/main.js` (updated test file paths)
