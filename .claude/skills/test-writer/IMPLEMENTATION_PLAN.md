# Test Coverage Gap Implementation Plan

## Current Status vs Gap Analysis

### What's Been Done
- Created test-writer skill with Anthropic-compliant structure
- Enabled 6 previously disabled test files (~22 test cases)
- Fixed bugs in `postUserAddresses.test.js` and `healthCheck.test.js`
- Added environment-specific test data configuration support

### Remaining Gap (from analysis)
**94 endpoints need tests** across 10 domains:

| Domain | Current | Gaps | Priority |
|--------|---------|------|----------|
| Bills | ~70% | 10 endpoints | HIGH |
| RCA | ~29% | 12 endpoints | HIGH |
| Payment | 0% | 21 endpoints | CRITICAL |
| Pago-Pay | ~25% | 12 endpoints | HIGH |
| Insurance | 0% | 11 endpoints | MEDIUM |
| Vignette | 0% | 5 endpoints | MEDIUM |
| POS-API | ~35% | 15 endpoints | MEDIUM |
| Subscriptions | ~63% | 3 endpoints | LOW |
| Ecommerce | 0% | 2 endpoints | LOW |
| UAA | ~25% | 3 endpoints | LOW |

---

## Implementation Phases

### Phase 1: Core Infrastructure (Immediate)
**Goal**: Extend infrastructure to support all domains

#### 1.1 Config System Enhancement
**Files to modify**: `test/config.js`

Add getters for new domain-specific test data:
```javascript
// POS API
static getPosApiHost() { return process.env.POS_HOST || ''; }
static getPosUuid() { return process.env.POS_UUID || ''; }

// Insurance
static getInsuranceHost() { return process.env.INSURANCE_HOST || ''; }
static getTestHouseId() { return process.env.TEST_HOUSE_ID || ''; }

// Vignette
static getVignetteHost() { return process.env.VIGNETTE_HOST || ''; }
static getTestVignetteId() { return process.env.TEST_VIGNETTE_ID || ''; }

// Ecommerce
static getEcommerceHost() { return process.env.ECOMMERCE_HOST || ''; }
static getTestOrderUuid() { return process.env.TEST_ORDER_UUID || ''; }
```

#### 1.2 API Client Enhancement
**Files to modify**: `test/src/utils/apiClient.js`

Extend service detection for multi-host support:
```javascript
this.isPosApi = this.host.includes('pos_v1_1') || this.host.includes('/pos');
this.isInsurance = this.host.includes('insurance');
this.isVignette = this.host.includes('vignette');
```

#### 1.3 Main.js Registration
**File to modify**: `test/src/main.js`

Add new domain arrays and CLI options:
- `paymentTestFiles`
- `insuranceTestFiles`
- `vignetteTestFiles`
- `posApiTestFiles`
- `ecommerceTestFiles`
- `uaaTestFiles`

---

### Phase 2: High Priority Gaps (Bills, RCA, Pago-Pay)

#### 2.1 Bills Domain - 10 Endpoints
**Directory**: `test/src/bills/`

| Endpoint | Test File | Priority |
|----------|-----------|----------|
| GET /sdk/bills/accounts | accounts/checkAccountList.test.js | HIGH |
| GET /sdk/bills/accounts/summary | accounts/checkAccountSummary.test.js | HIGH |
| POST /sdk/bills/accounts | accounts/checkAccountCreate.test.js | HIGH |
| DELETE /sdk/bills/accounts/{id} | accounts/checkAccountDelete.test.js | MEDIUM |
| DELETE /sdk/bills/invoices/{id} | invoices/checkInvoiceDelete.test.js | MEDIUM |
| PUT /sdk/bills/locations/{id} | locations/checkLocationUpdate.test.js | MEDIUM |
| DELETE /sdk/bills/locations/{id} | locations/checkLocationDelete.test.js | MEDIUM |
| PATCH /sdk/bills/locations/{id} | locations/checkLocationPatch.test.js | MEDIUM |
| DELETE /sdk/bills/user | user/checkUserDelete.test.js | LOW |
| DELETE /sdk/bills/user/{clientId} | user/checkClientDelete.test.js | LOW |

**Required**:
- Create schemas: `sdkAccountListResponse.json`, `sdkAccountSummaryResponse.json`, etc.
- Create test data: Account creation payloads

#### 2.2 RCA Domain - 12 Endpoints
**Directory**: `test/src/rca/`

| Endpoint | Test File | Priority |
|----------|-----------|----------|
| GET /sdk/rca/cars | cars/checkCarsList.test.js | HIGH |
| GET /sdk/rca/cars/{uuid}/expiries | cars/checkCarExpiries.test.js | HIGH |
| POST /sdk/rca/cars/{uuid}/expiries/{expiry} | cars/checkSetExpiry.test.js | HIGH |
| GET /sdk/rca/static | static/checkStaticData.test.js | HIGH |
| PUT /sdk/rca/offers | offers/checkUpdateOffer.test.js | HIGH |
| POST /sdk/rca/offers | offers/checkCreateOffer.test.js | HIGH |
| GET /sdk/rca/cars/widget | cars/checkCarsWidget.test.js | MEDIUM |
| PATCH /sdk/rca/cars/{uuid}/expiries | cars/checkPatchExpiry.test.js | MEDIUM |
| GET /sdk/rca/static/counties | static/checkCounties.test.js | MEDIUM |
| GET /sdk/rca/static/models | static/checkModels.test.js | MEDIUM |
| GET /sdk/rca/offers/requests | offers/checkOfferRequests.test.js | MEDIUM |
| GET /sdk/rca/discount | experiments/checkDiscount.test.js | LOW |

**Required**:
- Create schemas for all RCA responses
- Create test data for offer creation/update

#### 2.3 Pago-Pay Domain - 12 Endpoints
**Directory**: `test/src/pago/` (extend existing)

| Endpoint | Test File | Priority |
|----------|-----------|----------|
| GET /sdk/payments/accounts | accounts/checkPaymentAccounts.test.js | HIGH |
| GET /sdk/payments/pago/cards | cards/checkPagoCards.test.js | HIGH |
| POST /sdk/payments/pago/transactions | transactions/checkPagoTransaction.test.js | HIGH |
| GET /sdk/payments/pago/authorization | auth/checkPagoAuth.test.js | HIGH |
| GET /sdk/payments/pago/v2/authorization | auth/checkPagoAuthV2.test.js | HIGH |
| POST /sdk/payments/transactions | transactions/checkTransaction.test.js | HIGH |
| POST /sdk/payments/transactions/{entity}/status | transactions/checkTransactionStatus.test.js | HIGH |
| DELETE /sdk/payments/pago/cards/{id} | cards/checkDeleteCard.test.js | MEDIUM |
| POST /sdk/payments/upromania/transactions | upromania/checkUpTransaction.test.js | MEDIUM |
| GET /sdk/payments/upromania/cards | upromania/checkUpCards.test.js | MEDIUM |
| POST /sdk/payments/freemium/{id}/{auto} | freemium/checkFreemium.test.js | LOW |
| GET /sdk/payments/freemium/transaction/{id} | freemium/checkFreemiumTransaction.test.js | LOW |

---

### Phase 3: Critical New Domain - Payment (21 endpoints)

**Directory**: `test/src/payment/` (NEW)

#### Structure
```
test/src/payment/
├── authorization/
│   ├── checkAuthorization.test.js
│   └── checkAuthorizationLink.test.js
├── sale/
│   ├── checkPay.test.js
│   ├── checkPayment.test.js
│   ├── checkMoneyTransfer.test.js
│   └── checkBulkPay.test.js
├── cards/
│   ├── checkCards.test.js
│   ├── checkCardsNew.test.js
│   ├── checkSetDefaultCard.test.js
│   ├── checkRemoveDefaultCard.test.js
│   ├── checkReplaceCard.test.js
│   ├── checkRemoveCard.test.js
│   └── checkCardAlias.test.js
├── polling/
│   └── checkPaymentPoll.test.js
├── status/
│   └── checkPaymentStatus.test.js
├── limits/
│   └── checkLimitValidation.test.js
├── payments/
│   ├── checkPaymentsList.test.js
│   ├── checkPaymentDetails.test.js
│   └── checkPaymentDetailsV2.test.js
└── transactions/
    └── checkTransactionsList.test.js
```

**Required Infrastructure**:
- New config: `test/config.payment.{env}.json`
- New schemas: `test/schema/payment/`
- New test data: `test/res/data/payment/`

---

### Phase 4: New Domains (Insurance, Vignette, POS-API)

#### 4.1 Insurance Domain (11 endpoints)
**Directory**: `test/src/insurance/` (NEW)

```
test/src/insurance/
├── houses/
│   ├── checkHousesList.test.js
│   ├── checkHouseDetails.test.js
│   ├── checkCreateHouse.test.js
│   └── checkDeleteHouse.test.js
├── cessions/
│   ├── checkCessionsList.test.js
│   ├── checkCreateCession.test.js
│   └── checkDeleteCession.test.js
├── travel/
│   ├── checkTravelOffers.test.js
│   └── checkDeliverPolicy.test.js
├── household/
│   └── checkHousehold.test.js
└── config/
    └── checkInsuranceConfig.test.js
```

#### 4.2 Vignette Domain (5 endpoints)
**Directory**: `test/src/vignette/` (NEW)

```
test/src/vignette/
├── checkVignetteList.test.js
├── checkVignetteAllData.test.js
├── checkCreateVignette.test.js
├── checkUpdateVignette.test.js
└── checkDeleteVignette.test.js
```

#### 4.3 POS-API Domain (15 endpoints)
**Directory**: `test/src/pos/` (NEW)

```
test/src/pos/
├── account/
│   ├── checkAccountGet.test.js
│   ├── checkAccountPost.test.js
│   ├── checkAccountDelete.test.js
│   ├── checkAccount2fa.test.js
│   └── checkAccountValidate.test.js
├── enrolment/
│   ├── checkRegisterDevice.test.js
│   ├── checkReferralCode.test.js
│   ├── checkReferrerCode.test.js
│   ├── checkRefereeReminders.test.js
│   └── checkValidDevice.test.js
├── ocr/
│   ├── checkOcrNew.test.js
│   └── checkOcrDownload.test.js
└── flows/
    └── checkProcesses.test.js
```

---

### Phase 5: Lower Priority Gaps

#### 5.1 Subscriptions (3 endpoints)
**Extend**: `test/src/bills/subscriptions/`
- DELETE /sdk/subscriptions/user/subscription/{id}
- PUT /sdk/subscriptions/user/subscription/{id}
- POST /sdk/subscriptions/user/subscription

#### 5.2 Ecommerce (2 endpoints)
**Directory**: `test/src/ecommerce/` (NEW)
- GET /sdk/ecommerce/order-details/{orderUuid}
- GET /sdk/ecommerce/status/{orderId}

#### 5.3 UAA (3 endpoints)
**Extend**: `test/src/pago/` or new `test/src/uaa/`
- POST /uaa/oauth/token/revoke
- GET /uaa/v1/users
- POST /uaa/v1/users

---

## Critical Files to Modify

1. **test/config.js** - Add domain-specific config getters
2. **test/src/main.js** - Register all new test groups
3. **test/src/utils/apiClient.js** - Multi-service support (if needed)
4. **package.json** - Add npm scripts for new domains

## New Files to Create

### Config Files (per environment: staging, stage_bcr, stage_salt, live)
- `test/config.payment.{env}.json`
- `test/config.insurance.{env}.json`
- `test/config.vignette.{env}.json`
- `test/config.pos.{env}.json`
- `test/config.ecommerce.{env}.json`

### Schema Directories
- `test/schema/payment/`
- `test/schema/insurance/`
- `test/schema/vignette/`
- `test/schema/pos/`
- `test/schema/ecommerce/`

### Test Data Directories
- `test/res/data/payment/`
- `test/res/data/insurance/`
- `test/res/data/vignette/`
- `test/res/data/pos/`
- `test/res/data/ecommerce/`

---

## Verification Plan

### Per-Domain Testing
```bash
# Phase 2
npm run test:bills:staging
npm run test:rca:staging
npm run test:pago:staging

# Phase 3
npm run test:payment:staging

# Phase 4
npm run test:insurance:staging
npm run test:vignette:staging
npm run test:pos:staging

# Phase 5
npm run test:ecommerce:staging
npm run test:uaa:staging
```

### Coverage Verification
After each phase, verify:
1. All new tests pass on staging
2. HTML reports generated in `reports/`
3. No regression in existing tests

---

## Estimated Scope

| Phase | Endpoints | Test Files | Schemas | Priority |
|-------|-----------|------------|---------|----------|
| 1 | 0 | 0 | 0 | Infrastructure |
| 2 | 34 | ~25 | ~30 | HIGH |
| 3 | 21 | ~18 | ~20 | CRITICAL |
| 4 | 31 | ~25 | ~30 | MEDIUM |
| 5 | 8 | ~6 | ~8 | LOW |
| **Total** | **94** | **~74** | **~88** | |

---

## Next Steps

1. **Confirm priority order** - Should we start with Phase 2 (existing domains) or Phase 3 (Payment domain)?
2. **Confirm environment** - Which staging environment to use for validation?
3. **Test data availability** - Need valid test entity IDs, house IDs, etc. for each domain
