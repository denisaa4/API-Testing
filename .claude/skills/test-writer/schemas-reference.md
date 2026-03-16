# JSON Schema Reference - Test Writer Skill

Reference for creating and validating JSON schemas for API responses.

## Schema Location

All schemas stored in:
- `test/schema/sdk/` - SDK service responses
- `test/schema/pago/` - Pago App service responses

## Available Schemas

### Authentication
- `sdkAuthResponse.json` - Token response with accessToken

### Providers
- `sdkGetProvidersListResponse.json` - Full provider list
- `sdkGetProviderListTopScannedResponse.json` - Top scanned providers
- `sdkGetProviderListTopCrawledResponse.json` - Top crawled providers
- `sdkGetProviderListTypesResponse.json` - Provider types

### Accounts
- `sdkEnrollmentAccountResponse.json` - Account enrollment (complex nested)
- `sdkGetAccountsResponse.json` - Account list
- `sdkRefreshAccountResponse.json` - Refresh account
- `sdkAccountStatusResponse.json` - Account status

### Invoices
- `sdkPostScanInvoiceResponse.json` - Scan result
- `sdkGetInvoicePdfResponse.json` - PDF data
- `sdkGetPaymentOpResponse.json` - Payment order

### Subscriptions
- `sdkGetSubscriptionsResponse.json` - Subscription list
- `sdkGetUserSubscriptionResponse.json` - User subscription
- `sdkGetUserSubscriptionStatusResponse.json` - Subscription status
- `sdkCreateSubscriptionResponse.json` - Create result
- `sdkCancelSubscriptionResponse.json` - Cancel result

### Payments
- `sdkStartBcrTransactionResponse.json` - BCR transaction
- `sdkStartSaltTransactionResponse.json` - Salt transaction
- `sdkBcrTransactionStatusResponse.json` - BCR status
- `sdkSaltEntityStatusResponse.json` - Salt status
- `sdkPaymentStatusResponse.json` - Payment status
- `sdkGetCardsResponse.json` - User cards
- `sdkGetBankAccountsResponse.json` - Bank accounts

### Other
- `sdkEmptyBodyResponse.json` - Empty response validation
- `sdkGetBillsHistory.json` - Bills history
- `sdkGetBillsStaticData.json` - Static data
- `sdkGetBarcodeDetailsResponse.json` - Barcode details
- `sdkSpotlightResponse.json` - Spotlight data
- `sdkNotificationsResponse.json` - Notifications
- `sdkCheckLimitsResponse.json` - Limit checks
- `sdkGetCampaignsResponse.json` - Campaigns

## Standard Schema Pattern

### Basic Response Schema

```json
{
    "$schema": "http://json-schema.org/draft-07/schema#",
    "type": "object",
    "properties": {
        "error": { "type": "boolean" },
        "errorMsg": { "type": ["string", "null"] },
        "errorScreen": { "type": ["object", "null"] },
        "data": {
            "type": "object",
            "properties": {
                "id": { "type": "string" },
                "name": { "type": "string" },
                "status": {
                    "type": "string",
                    "enum": ["active", "pending", "inactive"]
                }
            },
            "required": ["id"]
        }
    },
    "required": ["error", "data"]
}
```

### Array Response Schema

```json
{
    "$schema": "http://json-schema.org/draft-07/schema#",
    "type": "object",
    "properties": {
        "error": { "type": "boolean" },
        "data": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "id": { "type": "string" },
                    "name": { "type": "string" },
                    "createdAt": { "type": "string", "format": "date-time" }
                },
                "required": ["id", "name"]
            }
        }
    },
    "required": ["error", "data"]
}
```

### Nested Objects Schema

```json
{
    "$schema": "http://json-schema.org/draft-07/schema#",
    "type": "object",
    "properties": {
        "error": { "type": "boolean" },
        "data": {
            "type": "object",
            "properties": {
                "account": {
                    "type": "object",
                    "properties": {
                        "id": { "type": "string" },
                        "provider": { "type": "string" }
                    },
                    "required": ["id"]
                },
                "locations": {
                    "type": "array",
                    "items": {
                        "type": "object",
                        "properties": {
                            "id": { "type": "string" },
                            "address": { "type": "string" },
                            "invoices": {
                                "type": "array",
                                "items": {
                                    "type": "object",
                                    "properties": {
                                        "id": { "type": "string" },
                                        "amount": { "type": "number" },
                                        "dueDate": { "type": "string" },
                                        "status": { "type": "string" }
                                    },
                                    "required": ["id", "amount"]
                                }
                            }
                        },
                        "required": ["id"]
                    }
                }
            },
            "required": ["account"]
        }
    },
    "required": ["error", "data"]
}
```

## Common Type Patterns

### Nullable Types
```json
"propertyName": { "type": ["string", "null"] }
```

### Enum Values
```json
"status": {
    "type": "string",
    "enum": ["pending", "processing", "completed", "failed"]
}
```

### Numeric Constraints
```json
"amount": {
    "type": "number",
    "minimum": 0
}
```

### Date/Time
```json
"createdAt": {
    "type": "string",
    "format": "date-time"
}
```

### Optional Properties
Only list in `required` array what must always be present.

## Using Schemas in Tests

```javascript
import { readFileSync } from 'fs';
import { join } from 'path';

// Load schema
const schemaPath = join(process.cwd(), 'test/schema/sdk/sdkGetProvidersListResponse.json');
const schema = JSON.parse(readFileSync(schemaPath, 'utf8'));

// Validate response
const validationResult = client.validateResponse(schema, response);
expect(validationResult).to.be.true;
```

## Creating New Schemas

1. Examine actual API response structure
2. Create schema in appropriate directory
3. Use `"$schema": "http://json-schema.org/draft-07/schema#"`
4. Define all expected properties with types
5. Use `required` array for mandatory fields
6. Test schema validation in test

## Schema Naming Convention

```
sdk{Action}{Entity}Response.json

Examples:
- sdkGetProvidersListResponse.json
- sdkPostScanInvoiceResponse.json
- sdkEnrollmentAccountResponse.json
- sdkCreateSubscriptionResponse.json
```
