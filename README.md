# API Testing Framework

A comprehensive Node.js-based REST API testing framework designed to validate multiple services within the Pago ecosystem. This framework provides automated testing capabilities for Bills (invoice and payment processing), Pago (core payment services), and RCA (Root Cause Analysis) services.

## Overview

The API Testing Framework serves QA engineers, developers, and DevOps teams by providing:

- **Automated API Validation**: Comprehensive testing of REST endpoints across staging and development environments
- **Group-based Test Execution**: Targeted testing of specific service domains (Bills, Pago, RCA)
- **Schema Validation**: JSON schema-based response validation using AJV
- **Rich Reporting**: HTML test reports with detailed results using Mochawesome
- **Multi-environment Support**: Configuration management for different deployment environments

## Project Structure

```
├── test/
│   ├── src/
│   │   ├── main.js              # Primary test runner and entry point
│   │   ├── bills/               # Bills service test suites
│   │   │   ├── providers/       # Provider API tests
│   │   │   ├── accounts/        # Account management tests
│   │   │   └── scan/            # Invoice scanning tests
│   │   ├── pago/                # Pago service test suites
│   │   ├── rca/                 # RCA service test suites
│   │   └── utils/               # Shared utilities and API clients
│   ├── config.js                # Environment configuration management
│   ├── res/data/                # Test data organized by domain
│   │   ├── bills/               # Bills processing test payloads
│   │   ├── pago/                # Pago service test payloads
│   │   └── rca/                 # RCA service test payloads
│   ├── schema/sdk/              # JSON schemas for response validation
│   └── .env                     # Environment variables and credentials
├── reports/                     # Generated test reports (HTML/JSON)
├── package.json                 # Dependencies and npm scripts
└── README.md                    # This file
```

## Getting Started

### Prerequisites

- Node.js (version 14 or higher)
- npm or yarn package manager
- Access to Pago development/staging environments

### Installation

1. Clone the repository:
```bash
git clone https://github.com/Pago-Stargate/API-testing.git
cd API-testing
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
   - Copy the example `.env` file in the `test/` directory
   - Update the environment variables with appropriate credentials and endpoints

### Environment Configuration

The framework uses environment variables defined in `test/.env`:

```bash
# SDK Service Configuration
HOST=https://sdk.dev.cloud.pago.ro
SDK_USER=your-username
SDK_PASSWORD=your-password
APPID=your-app-id

# Pago App Configuration
PAGO_APP_HOST=https://stage.pago.cloud
PAGO_APP_USER=your-app-username
PAGO_APP_PASS=your-app-password
```

#### Environment Deployment

The framework supports automatic environment configuration deployment for different environments:

- `stage_bcr` - Stage BCR environment
- `staging` - General staging environment  
- `stage_salt` - Stage Salt environment
- `live` - Production environment

Environment configurations are stored in `test/config.{environment}.json` files and automatically deployed to `test/.env` when running tests.

## Usage

### Running Tests

The framework provides several npm scripts for different test execution scenarios. Tests can be run using either a **2-step process** (deploy environment then test) or **combined commands** for convenience.

#### Environment Deployment (Step 1)

Deploy environment configuration without running tests:

```bash
npm run deploy:stage_bcr    # Deploy stage BCR environment
npm run deploy:staging      # Deploy staging environment
npm run deploy:stage_salt   # Deploy stage Salt environment
npm run deploy:live         # Deploy live environment
```

#### Test Execution (Step 2)

Run tests using existing environment configuration:

```bash
npm run test:all     # Run all test domains
npm run test:bills   # Run Bills domain tests
npm run test:pago    # Run Pago domain tests  
npm run test:rca     # Run RCA domain tests
```

#### Combined Environment + Test Commands

For convenience, you can run deployment and testing in a single command:

```bash
# All domains with environment
npm run test:all:stage_bcr
npm run test:all:staging
npm run test:all:stage_salt
npm run test:all:live

# Bills domain with environment
npm run test:bills:stage_bcr
npm run test:bills:staging
npm run test:bills:stage_salt
npm run test:bills:live

# Pago domain with environment
npm run test:pago:stage_bcr
npm run test:pago:staging
npm run test:pago:stage_salt
npm run test:pago:live

# RCA domain with environment
npm run test:rca:stage_bcr
npm run test:rca:staging
npm run test:rca:stage_salt
npm run test:rca:live
```

#### Manual 2-Step Process

For debugging or CI/CD pipelines, you can manually separate deployment and testing:

```bash
# Step 1: Deploy environment
npm run deploy:stage_bcr

# Step 2: Run tests (uses deployed environment)
npm run test:bills
```

#### Custom Test Execution

You can also run tests directly with custom parameters:

```bash
# Test execution only
node ./test/src/main.js --group=bills
node ./test/src/main.js --group=pago
node ./test/src/main.js --group=rca
node ./test/src/main.js --group=all

# Environment deployment only
node ./test/src/main.js --env=stage_bcr --deploy-only
node ./test/src/main.js --env=staging --deploy-only

# Combined deployment and testing
node ./test/src/main.js --env=stage_bcr --group=bills
```

### 2-Step Workflow Benefits

The framework supports both combined and 2-step execution workflows:

**When to use 2-step process:**
- **CI/CD Pipelines**: Separate deployment verification from test execution
- **Debugging**: Isolate environment deployment issues from test failures
- **Jenkins/Docker**: Avoid workspace isolation issues by ensuring deployment completes fully
- **Multiple Test Runs**: Deploy once, run different test groups multiple times

**When to use combined commands:**
- **Local Development**: Quick test execution with automatic environment setup
- **Simple Workflows**: When you need both deployment and testing in one step

### Test Reports

After running tests, HTML and JSON reports are generated in the `reports/` directory:
- `test-report.html` - Interactive HTML report with detailed test results
- `test-report.json` - JSON format report for programmatic analysis

## Test Domains

### Bills Domain
Tests for invoice and payment processing operations:
- **Provider APIs**: Validation of utility provider integrations
- **Account Management**: User account and location management
- **Invoice Scanning**: OCR and invoice processing workflows

### Pago Domain
Tests for core Pago payment services:
- **Authentication**: Token-based authentication flows
- **Account Validation**: User account verification processes

### RCA Domain
Tests for Root Cause Analysis services:
- **User Management**: Address and profile management
- **Vehicle Management**: Car registration and management
- **Authentication**: RCA-specific authentication flows

## Architecture

### Core Components

- **Test Runner** (`test/src/main.js`): Orchestrates test execution with group-based filtering
- **Configuration Manager** (`test/config.js`): Abstracts environment-specific settings
- **API Clients** (`test/src/utils/`): Reusable HTTP clients for different services
- **Schema Validators**: JSON schema validation using AJV library

### Key Dependencies

- **Mocha**: Test framework and runner
- **Chai**: Assertion library for test validation
- **Axios**: HTTP client for API requests
- **AJV**: JSON Schema validation
- **Mochawesome**: HTML test reporting
- **dotenv**: Environment variable management

## Development

### Adding New Tests

1. Create test files in the appropriate domain directory (`bills/`, `pago/`, or `rca/`)
2. Add test data payloads to `test/res/data/{domain}/`
3. Define response schemas in `test/schema/sdk/`
4. Update the test file arrays in `main.js` if needed

### Test Structure Example

```javascript
import { expect } from 'chai';
import ApiHelper from '../utils/apiHelper.js';
import ApiSdkClient from '../utils/apiSdkClient.js';

describe('Your Test Suite', function() {
    it('should validate API endpoint', async function() {
        const client = new ApiHelper(new ApiSdkClient());
        const response = await client.get('/api/endpoint');
        
        expect(response).to.have.property('error', false);
        // Add schema validation
        const validationResult = client.validateResponse(schema, response);
        expect(validationResult).to.be.true;
    });
});
```

### Schema Validation

All API responses are validated against JSON schemas stored in `test/schema/sdk/`. This ensures:
- Response structure consistency
- Data type validation
- Required field verification
- API contract compliance

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/new-test-suite`)
3. Add your tests and documentation
4. Run the test suite to ensure everything works
5. Commit your changes (`git commit -am 'Add new test suite'`)
6. Push to the branch (`git push origin feature/new-test-suite`)
7. Create a Pull Request

## Troubleshooting

### Common Issues

**Authentication Errors**: Verify that environment variables in `test/.env` are correctly set and credentials are valid. Ensure you're using the correct variable names (`SDK_USER`, `SDK_PASSWORD`).

**Environment Deployment Issues**: If tests fail with authentication errors, try the 2-step process:
```bash
npm run deploy:stage_bcr  # Verify deployment succeeds
cat test/.env             # Check environment variables are correct
npm run test:bills        # Run tests separately
```

**Jenkins/CI Workspace Issues**: Use the 2-step deployment process to avoid workspace isolation problems:
```bash
npm run deploy:stage_bcr && npm run test:bills
```

**Network Timeouts**: Check network connectivity to the target environments and consider increasing timeout values in test configuration.

**Schema Validation Failures**: Ensure API responses match the expected schema format. Update schemas if API contracts have changed.

**Missing Dependencies**: Run `npm install` to ensure all required packages are installed.

### Debug Mode

For detailed debugging information, you can run tests with additional logging:
```bash
DEBUG=* npm run test:bills
```

## License

This project is licensed under the ISC License - see the package.json file for details.

## Support

For questions, issues, or contributions, please:
- Open an issue in the GitHub repository
- Contact the development team
- Review the test reports for detailed error information
