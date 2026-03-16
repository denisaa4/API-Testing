# Patterns Reference - Test Writer Skill

Complete reference for advanced testing patterns in the Pago API testing framework.

## Authentication Patterns

### SDK Service Authentication (Bills, RCA domains)

```javascript
// Auth endpoint: POST /api/auth/token
// Request file: test/res/data/{domain}/auth{Domain}TokenRequest.json

it('should login and get token', async function() {
    sdkClient = new ApiClient(true); // Basic auth
    client = new ApiHelper(sdkClient);

    const authTokenRequestPath = join(process.cwd(), 'test/res/data/bills/authBillsTokenRequest.json');
    const authTokenRequest = JSON.parse(readFileSync(authTokenRequestPath, 'utf8'));
    const schemaPath = join(process.cwd(), 'test/schema/sdk/sdkAuthResponse.json');
    const authResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

    try {
        const response = await client.post(`${sdkClient.host}/api/auth/token`, authTokenRequest);
        expect(response).to.have.property('accessToken');
        global.accessToken = response.accessToken; // Store for subsequent tests

        const validationResult = client.validateResponse(authResponseSchema, response);
        expect(validationResult).to.be.true;
    } catch (error) {
        expect(
            error.isAxiosError,
            `Error during authentication: ${JSON.stringify(error.response?.data)} | ${error.message}`
        ).to.be.false;
    }
});
```

### Pago App Authentication (Pago, iPay domains)

```javascript
// Auth endpoint: POST /authentication/uaa/oauth/token
// Note: Uses form-urlencoded (third param = true)
// Response has 'access_token' (underscore, not camelCase)

it('should login to pago app', async function() {
    pagoClient = new ApiClient(true);
    client = new ApiHelper(pagoClient);

    const authRequestPath = join(process.cwd(), 'test/res/data/pago/authPagoAppRequest.json');
    const authRequest = JSON.parse(readFileSync(authRequestPath, 'utf8'));

    try {
        const response = await client.post(
            `${pagoClient.host}/authentication/uaa/oauth/token`,
            authRequest,
            true // Form URL-encoded
        );
        expect(response).to.have.property('access_token');
        global.accessToken = response.access_token;
    } catch (error) {
        expect(
            error.isAxiosError,
            `Error during Pago App auth: ${JSON.stringify(error.response?.data)} | ${error.message}`
        ).to.be.false;
    }
});
```

## Error Handling Patterns

### Standard Try-Catch (Always Use)

```javascript
try {
    const response = await client.{method}(url, data);

    // Property assertions
    expect(response).to.be.an('object');
    expect(response).to.have.property('error', false);

    // Schema validation
    const validationResult = client.validateResponse(schema, response);
    expect(validationResult).to.be.true;

} catch (error) {
    expect(
        error.isAxiosError,
        `Error {action description}: ${JSON.stringify(error.response?.data)} | ${error.message}`
    ).to.be.false;
}
```

### API Error Check (When error property exists)

```javascript
if (response.error === true) {
    expect.fail(`Operation failed - API returned error: ${response.errorMsg || 'Unknown error'}`);
}
```

## Dynamic Request Data

### Using JsonHelper for Immutable Updates

```javascript
import JsonHelper from '../../utils/jsonHelper.js';

// Update property without writing to disk
let request = JsonHelper.updateJsonPropertyImmutable(filePath, "propertyName", newValue);

// Update nested property
request = JsonHelper.updateObjectPropertyImmutable(request, "nested.property", newValue);

// Update array element
request = JsonHelper.updateObjectPropertyImmutable(request, "items[0].id", dynamicId);
```

## Parameterized Tests

### Multiple Test Cases Pattern

```javascript
const testCases = [
    'entireInvoicePaymentWithMoneyWithExistingCardRequest.json',
    'entireInvoicePaymentWithPointsWithExistingCardRequest.json',
    'entireInvoicePaymentWithMoneyAndPointsWithExistingCardRequest.json',
];

testCases.forEach(testCaseFile => {
    describe(`Payment test - ${testCaseFile.replace('Request.json', '')}`, function() {
        it('should login and get token', async function() { /* auth */ });

        it('should process payment', async function() {
            const requestPath = join(process.cwd(), `test/res/data/pago/invoices/${testCaseFile}`);
            const request = JSON.parse(readFileSync(requestPath, 'utf8'));
            // ... test implementation
        });
    });
});
```

## Browser Automation (3DS Payment Flow)

### Puppeteer Setup

```javascript
import puppeteer from 'puppeteer';
import PuppeteerPaymentHelper from '../../utils/puppeteerPaymentHelper.js';

const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
});

try {
    const page = await browser.newPage();
    await page.goto(paymentUrl, { waitUntil: 'networkidle2', timeout: 30000 });

    // Handle 3DS authentication
    await PuppeteerPaymentHelper.handle3DSAuthenticationFlow(page, client);

    await browser.close();
} catch (error) {
    await browser.close();
    throw error;
}
```

### Fill Card Payment Form

```javascript
await PuppeteerPaymentHelper.fillCardPaymentForm(page, {
    cardNumber: '4111111111111111',
    expiry: '12/25',
    cvv: '123'
});
```

## Polling/Retry Pattern

### Wait for Async Status

```javascript
let isTerminal = false;
const maxRetries = 10;
const retryDelay = 3000; // 3 seconds

for (let attempt = 1; attempt <= maxRetries; attempt++) {
    console.log(`Attempt ${attempt}/${maxRetries}: Checking status...`);

    const statusResponse = await client.post(endpoint, statusRequest);
    const currentStatus = statusResponse.data.status;

    if (currentStatus === 'finalized' || currentStatus === 'rejected') {
        isTerminal = true;
        console.log(`Terminal status reached: ${currentStatus}`);
        break;
    }

    if (attempt < maxRetries) {
        await new Promise(resolve => setTimeout(resolve, retryDelay));
    }
}

expect(isTerminal, 'Payment should reach terminal status').to.be.true;
```

## CRUD Flow Example

### Complete Resource Lifecycle Test

```javascript
describe('Check {resource} rest api validation tests', function() {
    // 1. AUTHENTICATE
    it('should login and get token', async function() {
        // ... standard auth
        global.accessToken = response.accessToken;
    });

    // 2. CREATE
    it('should create {resource}', async function() {
        const request = JSON.parse(readFileSync(createRequestPath, 'utf8'));
        const response = await client.post(`${sdkClient.host}/endpoint`, request);

        expect(response).to.have.property('error', false);
        global.resourceId = response.data.id; // Store for later
    });

    // 3. READ
    it('should get {resource} by id', async function() {
        const response = await client.get(`${sdkClient.host}/endpoint/${global.resourceId}`, {});
        expect(response).to.have.property('error', false);
    });

    // 4. UPDATE
    it('should update {resource}', async function() {
        const request = { name: 'Updated Name' };
        const response = await client.patch(`${sdkClient.host}/endpoint/${global.resourceId}`, request);
        expect(response).to.have.property('error', false);
    });

    // 5. DELETE
    it('should delete {resource}', async function() {
        const response = await client.delete(`${sdkClient.host}/endpoint/${global.resourceId}`, {});
        expect(response).to.have.property('error', false);
    });
});
```

## Global Variables Reference

| Variable | Purpose | Set In |
|----------|---------|--------|
| `global.accessToken` | JWT for authenticated requests | Auth test |
| `global.electricaId` | Connected account ID | Account enrollment |
| `global.locationId` | Location/enrollment ID | Account enrollment |
| `global.scanInvoiceId` | Scanned invoice ID | Scan test |
| `global.cardId` | User's card ID | Card listing |
| `global.payableEntitiesId` | Payment entity ID | Invoice scan |
| `global.testTransactionId` | BCR/Salt transaction ID | Transaction start |
| `global.scannedInvoiceDueDate` | Invoice due date | Invoice details |

## Available Endpoints by Domain

### Bills Domain
- `POST /api/auth/token` - Authentication
- `GET /api/bills/providers` - List providers
- `GET /sdk/bills/providers/top-scanned` - Top scanned providers
- `GET /sdk/bills/providers/types` - Provider types
- `GET /sdk/bills/providers/top-crawled` - Top crawled providers
- `GET /sdk/bills/static` - Static data
- `POST /sdk/bills/accounts/{provider}.crawler` - Connect account
- `GET /sdk/bills/accounts/{id}` - Get account details
- `PATCH /sdk/bills/locations/{id}` - Update location
- `DELETE /sdk/bills/locations/{id}` - Delete location
- `GET /sdk/bills/history` - Bills history
- `POST /sdk/bills/invoices/{provider}.crawler` - Scan invoice
- `GET /sdk/bills/invoices/{id}/pdf` - Get invoice PDF
- `POST /sdk/bills/invoices/{id}/dueDate` - Set due date
- `DELETE /sdk/bills/invoices/{id}` - Delete invoice
- `GET /sdk/subscriptions` - List subscriptions

### RCA Domain
- `POST /api/auth/token` - Authentication
- `POST /sdk/rca/addresses` - Save address
- `GET /sdk/rca/addresses` - Get addresses
- `POST /sdk/rca/cars` - Save car
- `DELETE /sdk/rca/cars` - Delete car

### Pago Domain
- `POST /authentication/uaa/oauth/token` - Authentication
- `GET /pos_v1_1/account/validate-v2` - Validate account
- `GET /pos_v1_1/account/suspect-accounts` - Suspect accounts
- `GET /providers/top-scanned/{count}` - Top providers

### iPay Domain
- `POST /sdk/bills/invoices/{provider}.crawler` - Scan invoice
- `GET /payment/cards` - List cards
- `POST /sdk/payments/pago/v2/transactions` - Start payment
- `POST /sdk/payments/pago/v2/transactions/invoice/status` - Payment status
