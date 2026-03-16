# API Test Coverage Gap Analysis

**Generated:** 2026-01-15
**Source Repo:** Pago-Stargate/pago
**Target Repo:** Pago-Stargate/API-testing

## Summary Statistics

| Domain | Currently Tested | Gaps Found | Coverage % |
|--------|-----------------|------------|------------|
| **Bills** | 23 endpoints | 10 endpoints | ~70% |
| **RCA** | 5 endpoints | 12 endpoints | ~29% |
| **Payment** | 0 endpoints | 21 endpoints | 0% |
| **Pago-Pay** | 4 endpoints | 12 endpoints | ~25% |
| **Insurance** | 0 endpoints | 11 endpoints | 0% (New) |
| **Vignette** | 0 endpoints | 5 endpoints | 0% (New) |
| **POS-API** | 8 endpoints | 15 endpoints | ~35% |
| **Subscriptions** | 5 endpoints | 3 endpoints | ~63% |
| **Ecommerce** | 0 endpoints | 2 endpoints | 0% (New) |
| **UAA** | 1 endpoint | 3 endpoints | ~25% |

**Total Gaps: ~94 endpoints need tests**

---

## BILLS DOMAIN - GAPS

| HTTP Method | Endpoint | Controller | Priority |
|------------|----------|------------|----------|
| GET | `/sdk/bills/accounts` | AccountEndpoints | HIGH |
| GET | `/sdk/bills/accounts/summary` | AccountEndpoints | HIGH |
| POST | `/sdk/bills/accounts` | AccountEndpoints | HIGH |
| DELETE | `/sdk/bills/accounts/{id}` | AccountEndpoints | MEDIUM |
| DELETE | `/sdk/bills/invoices/{id}` | InvoiceEndpoints | MEDIUM |
| PUT | `/sdk/bills/locations/{id}` | LocationEndpoints | MEDIUM |
| DELETE | `/sdk/bills/locations/{id}` | LocationEndpoints | MEDIUM |
| PATCH | `/sdk/bills/locations/{id}` | LocationEndpoints | MEDIUM |
| DELETE | `/sdk/bills/user` | UserEndpoints | LOW |
| DELETE | `/sdk/bills/user/{clientId}` | UserEndpoints | LOW |

---

## RCA DOMAIN - GAPS

| HTTP Method | Endpoint | Controller | Priority |
|------------|----------|------------|----------|
| GET | `/sdk/rca/cars` | RcaEndpoints | HIGH |
| GET | `/sdk/rca/cars/widget` | RcaEndpoints | MEDIUM |
| GET | `/sdk/rca/cars/{uuid}/expiries` | RcaEndpoints | HIGH |
| POST | `/sdk/rca/cars/{uuid}/expiries/{expiry}` | RcaEndpoints | HIGH |
| PATCH | `/sdk/rca/cars/{uuid}/expiries` | RcaEndpoints | MEDIUM |
| GET | `/sdk/rca/static` | RcaEndpoints | HIGH |
| GET | `/sdk/rca/static/counties` | RcaEndpoints | MEDIUM |
| GET | `/sdk/rca/static/models` | RcaEndpoints | MEDIUM |
| PUT | `/sdk/rca/offers` | OffersEndpoint | HIGH |
| POST | `/sdk/rca/offers` | OffersEndpoint | HIGH |
| GET | `/sdk/rca/offers/requests` | OffersEndpoint | MEDIUM |
| GET | `/sdk/rca/discount` | RcaExperimentsEndpoints | LOW |

---

## PAYMENT DOMAIN - GAPS

| HTTP Method | Endpoint | Controller | Priority |
|------------|----------|------------|----------|
| POST | `/sdk/payment/authorization` | AuthorizationEndpoint | HIGH |
| POST | `/sdk/payment/authorization/link` | AuthorizationEndpoint | HIGH |
| POST | `/sdk/payment/pay` | SaleEndpoint | HIGH |
| POST | `/sdk/payment/payment` | SaleEndpoint | HIGH |
| POST | `/sdk/payment/payment/moneytransfer` | SaleEndpoint | MEDIUM |
| POST | `/sdk/payment/pay/bulk` | SaleEndpoint | MEDIUM |
| GET | `/sdk/payment/cards` | CardEndpoint | HIGH |
| GET | `/sdk/payment/cards-new` | CardEndpoint | MEDIUM |
| PUT | `/sdk/payment/card/{cardId}/default` | CardEndpoint | MEDIUM |
| DELETE | `/sdk/payment/card/{cardId}/default` | CardEndpoint | MEDIUM |
| POST | `/sdk/payment/card/replace/{oldCardId}/{newCardId}` | CardEndpoint | LOW |
| DELETE | `/sdk/payment/card/remove/{cardId}` | CardEndpoint | MEDIUM |
| PUT | `/sdk/payment/card/alias` | CardEndpoint | LOW |
| POST | `/sdk/payment/reset` | ResetEndpoint | MEDIUM |
| GET | `/sdk/payment/poll/{orderId}` | PaymentPollingEndpoint | HIGH |
| GET | `/sdk/payment/status/{type}/{id}` | StatusEndpoint | HIGH |
| POST | `/sdk/payment/limit/validation` | LimitEndpoint | MEDIUM |
| GET | `/sdk/payment/payments` | PaymentsEndpoint | MEDIUM |
| GET | `/sdk/payment/payment-details` | PaymentsEndpoint | MEDIUM |
| GET | `/sdk/payment/payment-details-v2` | PaymentsEndpoint | MEDIUM |
| GET | `/sdk/payment/transactions` | TransactionsEndpoint | MEDIUM |

---

## PAGO-PAY DOMAIN - GAPS

| HTTP Method | Endpoint | Controller | Priority |
|------------|----------|------------|----------|
| GET | `/sdk/payments/accounts` | AccountEndpoints | HIGH |
| GET | `/sdk/payments/pago/cards` | PagoTransactionEndpoints | HIGH |
| POST | `/sdk/payments/pago/transactions` | PagoTransactionEndpoints | HIGH |
| GET | `/sdk/payments/pago/authorization` | PagoTransactionEndpoints | HIGH |
| GET | `/sdk/payments/pago/v2/authorization` | PagoTransactionEndpoints | HIGH |
| DELETE | `/sdk/payments/pago/cards/{id}` | PagoTransactionEndpoints | MEDIUM |
| POST | `/sdk/payments/transactions` | TransactionEndpoints | HIGH |
| POST | `/sdk/payments/transactions/{entity}/status` | TransactionEndpoints | HIGH |
| POST | `/sdk/payments/upromania/transactions` | UpRomaniaTransactionEndpoints | MEDIUM |
| GET | `/sdk/payments/upromania/cards` | UpRomaniaTransactionEndpoints | MEDIUM |
| POST | `/sdk/payments/freemium/{id}/{auto}` | FreemiumEndpoints | LOW |
| GET | `/sdk/payments/freemium/transaction/{id}` | FreemiumEndpoints | LOW |

---

## INSURANCE DOMAIN - GAPS (New Domain - No Current Tests)

| HTTP Method | Endpoint | Controller | Priority |
|------------|----------|------------|----------|
| GET | `/sdk/insurance/houses` | HouseEndpoints | HIGH |
| GET | `/sdk/insurance/houses/{houseId}` | HouseEndpoints | HIGH |
| POST | `/sdk/insurance/houses` | HouseEndpoints | HIGH |
| DELETE | `/sdk/insurance/houses/{houseId}` | HouseEndpoints | MEDIUM |
| GET | `/sdk/insurance/cessions` | CessionEndpoint | MEDIUM |
| POST | `/sdk/insurance/cessions` | CessionEndpoint | MEDIUM |
| DELETE | `/sdk/insurance/cessions/{cessionId}` | CessionEndpoint | LOW |
| POST | `/sdk/insurance/travel/offers` | TravelEndpoint | HIGH |
| POST | `/sdk/insurance/travel/request-deliver-policy` | OffersEndpoint | MEDIUM |
| POST | `/sdk/insurance/household` | HouseholdEndpoint | MEDIUM |
| GET | `/sdk/insurance/config` | ConfigEndpoint | LOW |

---

## VIGNETTE DOMAIN - GAPS (New Domain - No Current Tests)

| HTTP Method | Endpoint | Controller | Priority |
|------------|----------|------------|----------|
| GET | `/sdk/vignette/` | VignetteEndpoint | HIGH |
| GET | `/sdk/vignette/all-data` | VignetteEndpoint | HIGH |
| POST | `/sdk/vignette/` | VignetteEndpoint | HIGH |
| DELETE | `/sdk/vignette/{id}` | VignetteEndpoint | MEDIUM |
| PUT | `/sdk/vignette/{id}` | VignetteEndpoint | MEDIUM |

---

## POS-API DOMAIN - GAPS

| HTTP Method | Endpoint | Controller | Priority |
|------------|----------|------------|----------|
| GET | `/pos_v1_1/account/{uri}/{posUUID}/{ownAccount}` | AccountEndpoint | HIGH |
| POST | `/pos_v1_1/account/{uri}/{id}` | AccountEndpoint | HIGH |
| DELETE | `/pos_v1_1/account/{uri}/{id}` | AccountEndpoint | MEDIUM |
| POST | `/pos_v1_1/account/2fa` | AccountEndpoint | MEDIUM |
| PUT | `/pos_v1_1/account/2fa` | AccountEndpoint | MEDIUM |
| GET | `/pos_v1_1/account/validate` | AccountEndpoint | MEDIUM |
| PUT | `/pos_v1_1/account/validate` | AccountEndpoint | MEDIUM |
| GET | `/pos_v1_1/register-device` | EnrolmentEndpoint | MEDIUM |
| POST | `/pos_v1_1/referral-code/{posUUID}` | EnrolmentEndpoint | LOW |
| PUT | `/pos_v1_1/referrer-code/{posUUID}` | EnrolmentEndpoint | LOW |
| POST | `/pos_v1_1/referee-reminders/{posUUID}/{refereeId}` | EnrolmentEndpoint | LOW |
| GET | `/pos_v1_1/valid-device/{phoneId}/{mac}` | EnrolmentEndpoint | MEDIUM |
| POST | `/pos_v1_1/ocr/new` | OCREndpoint | MEDIUM |
| GET | `/pos_v1_1/ocr/download/{ocdDataId}` | OCREndpoint | LOW |
| GET | `/pos_v1_1/processes` | FlowsEndpoint | LOW |

---

## SUBSCRIPTIONS DOMAIN - GAPS

| HTTP Method | Endpoint | Controller | Priority |
|------------|----------|------------|----------|
| DELETE | `/sdk/subscriptions/user/subscription/{id}` | SubscriptionEndpoints | HIGH |
| PUT | `/sdk/subscriptions/user/subscription/{id}` | SubscriptionEndpoints | HIGH |
| POST | `/sdk/subscriptions/user/subscription` | SubscriptionEndpoints | HIGH |

---

## ECOMMERCE DOMAIN - GAPS (New Domain)

| HTTP Method | Endpoint | Controller | Priority |
|------------|----------|------------|----------|
| GET | `/sdk/ecommerce/order-details/{orderUuid}` | ECommerceEndpoint | HIGH |
| GET | `/sdk/ecommerce/status/{orderId}` | ECommerceEndpoint | HIGH |

---

## UAA/AUTH DOMAIN - GAPS

| HTTP Method | Endpoint | Controller | Priority |
|------------|----------|------------|----------|
| POST | `/uaa/oauth/token/revoke` | Oauth2TokenRevocationEndpoint | MEDIUM |
| GET | `/uaa/v1/users` | UserRestEndpointV1 | LOW |
| POST | `/uaa/v1/users` | UserRestEndpointV1 | LOW |

---

## Priority Legend

- **HIGH**: Core business flow, frequently used, or blocking other tests
- **MEDIUM**: Important for coverage but not critical path
- **LOW**: Edge cases, admin functions, or rarely used endpoints

## Notes

1. Endpoints were discovered by scanning 277 `@RestController` classes across 50+ services
2. Internal (`/internal/*`) and admin (`/admin/*`) endpoints were excluded
3. Versioned endpoints (v1, v2) are treated as separate endpoints
4. HTTP methods are differentiated (GET vs POST on same path = 2 endpoints)
5. Disabled tests in the original coverage report were NOT counted as gaps
