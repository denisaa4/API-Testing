# API Test Gap Analysis - DTO Payloads Reference

**Generated:** 2026-01-16
**Purpose:** Request/Response payload reference for test generation

---

## Table of Contents
1. [Bills Domain](#bills-domain)
2. [RCA Domain](#rca-domain)
3. [Payment Domain](#payment-domain)
4. [Pago-Pay Domain](#pago-pay-domain)
5. [Insurance Domain](#insurance-domain)
6. [Vignette Domain](#vignette-domain)
7. [POS-API Domain](#pos-api-domain)
8. [Subscriptions Domain](#subscriptions-domain)
9. [Ecommerce Domain](#ecommerce-domain)

---

## Bills Domain

### GET /sdk/bills/accounts
**Controller:** `AccountEndpoints:155`

**Request:** None (headers only)

**Headers:**
- `Platform`: String (optional)
- `Accept-Language`: String (default: "ro_RO")
- `User-Agent`: String (optional)
- `SDK-Version`: String (optional)
- `Appid`: UUID (optional)

**Response:** `AccountsListResponseDTO`
```json
{
  "activeAccounts": [AccountDTO],
  "suspendedAccounts": [AccountDTO],
  "validationAccounts": [AccountDTO]
}
```

**AccountDTO:**
```json
{
  "id": 123,
  "username": "string",
  "uri": "string",
  "scanned": true,
  "locations": [LocationDTO]
}
```

---

### GET /sdk/bills/accounts/summary
**Controller:** `AccountEndpoints:209`

**Request:** None (headers only)

**Headers:**
- `Platform`: String (optional)
- `Accept-Language`: String (default: "ro_RO")
- `Country-Code`: String (default: "RO")
- `Appid`: UUID (optional)

**Response:** `AccountsSummaryListResponseDTO`
```json
{
  "billsList": [BillsSummaryDTO],
  "hasConnectedAccounts": true
}
```

**BillsSummaryDTO:**
```json
{
  "id": 123,
  "dueAmount": 150.50,
  "dueDate": "2026-02-15"
}
```

---

### POST /sdk/bills/accounts
**Controller:** `AccountEndpoints:39`

**Request:** `MigrateCodeDTO`
```json
{
  "migrationCode": "ABC123XYZ"
}
```

**Response:** `AccountsListResponseDTO` (same as GET /accounts)

---

### DELETE /sdk/bills/accounts/{id}
**Controller:** `AccountEndpoints:189`

**Path Params:**
- `id`: long (required)

**Request:** None

**Response:** Empty (wrapped in PagoDTO)

---

### DELETE /sdk/bills/invoices/{id}
**Controller:** `InvoiceEndpoints:77`

**Path Params:**
- `id`: Long (required)

**Request:** None

**Response:** Empty (wrapped in PagoDTO)

---

### PUT /sdk/bills/locations/{id}
**Controller:** `LocationEndpoints:40`

**Path Params:**
- `id`: long (required)

**Request:** None

**Response:** Empty (wrapped in PagoDTO)

---

### DELETE /sdk/bills/locations/{id}
**Controller:** `LocationEndpoints:22`

**Path Params:**
- `id`: long (required)

**Request:** None

**Response:** Empty (wrapped in PagoDTO)

---

### PATCH /sdk/bills/locations/{id}
**Controller:** `LocationEndpoints:57`

**Path Params:**
- `id`: long (required)

**Request:** `LocationUpdateDTO`
```json
{
  "alias": "My Home Electric",
  "locationIcon": 5
}
```

**Response:** Empty (wrapped in PagoDTO)

---

## RCA Domain

### GET /sdk/rca/cars
**Controller:** `RcaEndpoints:84`

**Headers:**
- `Platform`: String (optional)
- `Accept-Language`: String (default: "ro_RO")
- `SDK-Version`: String (optional)
- `Appid`: UUID (optional)

**Response:** `List<InsuranceSDKCarDTO>`
```json
[{
  "uuid": "550e8400-e29b-41d4-a716-446655440000",
  "categoryId": 1,
  "brandId": 45,
  "model": "Golf",
  "vin": "WVWZZZ3CZWE123456",
  "cc": 1968,
  "seats": 5,
  "power": 150,
  "maxWeight": 1800,
  "year": 2020,
  "color": "Black",
  "fuelTypeId": 2,
  "vehiclePurposeId": 1,
  "inLeasing": false,
  "leasingCompanyId": null,
  "registrationNumber": "B123ABC",
  "identityCard": "ABC123456",
  "addressUUID": "660e8400-e29b-41d4-a716-446655440001",
  "createdAt": "2025-01-15T10:30:00Z",
  "RCAs": [InsuranceSDKRCADetailsDTO],
  "complete": true,
  "informUser": false,
  "logoUrl": "https://...",
  "expiries": CarExpiriesDTO,
  "weight": 1450
}]
```

---

### GET /sdk/rca/cars/widget
**Controller:** `RcaEndpoints:119`

**Query Params:**
- `limit`: Integer (default: 1)

**Response:** `List<InsuranceSDKCarDTO>` (same structure as above)

---

### GET /sdk/rca/cars/{uuid}/expiries
**Controller:** `RcaEndpoints:166`

**Path Params:**
- `uuid`: UUID (required)

**Response:** `CarExpiriesDTO`
```json
{
  "rca": {
    "expiryDate": "2026-06-15",
    "expiryDetails": "Expires in 5 months",
    "status": "VALID",
    "updating": false,
    "editable": true,
    "lastUpdated": 1705312800000
  },
  "vignette": {
    "expiryDate": "2026-12-31",
    "expiryDetails": "Annual vignette",
    "status": "VALID",
    "updating": false,
    "editable": true,
    "lastUpdated": 1705312800000
  },
  "itp": {
    "expiryDate": "2027-03-20",
    "expiryDetails": "ITP valid",
    "status": "VALID",
    "updating": false,
    "editable": true,
    "lastUpdated": 1705312800000
  }
}
```

**ExpiriesStatus enum:** `VALID`, `EXPIRING_SOON`, `EXPIRED`, `UNKNOWN`

---

### POST /sdk/rca/cars/{uuid}/expiries/{expiry}
**Controller:** `RcaEndpoints:228`

**Path Params:**
- `uuid`: UUID (required)
- `expiry`: String (required) - values: `rca`, `itp`, `vignette`

**Request:** `CarExpiryRequestDTO`
```json
{
  "expiryDate": "2027-06-15"
}
```

**Response:** `CarExpiriesDTO` (same as above)

---

### PATCH /sdk/rca/cars/{uuid}/expiries
**Controller:** `RcaEndpoints:182`

**Path Params:**
- `uuid`: UUID (required)

**Request:** None

**Response:** `InsuranceSDKCarDTO` (triggers refresh of expiries)

---

### GET /sdk/rca/static
**Controller:** `RcaEndpoints:58`

**Response:** `InsuranceStaticDataDTO`
```json
{
  "fuelTypes": [
    {"id": 1, "name": "Benzina"},
    {"id": 2, "name": "Diesel"},
    {"id": 3, "name": "Electric"}
  ],
  "vehiclePurposes": [
    {"id": 1, "name": "Personal"},
    {"id": 2, "name": "Comercial"}
  ],
  "carCategories": [
    {"id": 1, "name": "Autoturism"},
    {"id": 2, "name": "Autoutilitara"}
  ],
  "brands": [
    {"id": 1, "name": "Volkswagen", "logo": "https://..."}
  ],
  "leasingLegalEntities": [
    {"id": 1, "name": "BCR Leasing", "fiscalCode": "RO12345678"}
  ],
  "userAddressIcons": [
    {"id": 1, "name": "Home", "logo": "https://..."}
  ]
}
```

---

### GET /sdk/rca/static/counties
**Controller:** `RcaEndpoints:68`

**Headers:**
- `Country-Code`: String (default: "RO")

**Response:** `List<CountyDTO>`
```json
[{
  "id": 1,
  "name": "Bucuresti",
  "shortName": "B",
  "cities": [
    {"id": 1, "name": "Sector 1"},
    {"id": 2, "name": "Sector 2"}
  ]
}]
```

---

### GET /sdk/rca/static/models
**Controller:** `RcaEndpoints:77`

**Query Params:**
- `brand`: Integer (required)

**Response:** `List<InsuranceModelDTO>`
```json
[
  {"id": 1, "name": "Golf"},
  {"id": 2, "name": "Passat"},
  {"id": 3, "name": "Tiguan"}
]
```

---

### PUT /sdk/rca/offers
**Controller:** `OffersEndpoint:64`

**Request:** `InsuranceSDKRequestDTO`
```json
{
  "carId": "550e8400-e29b-41d4-a716-446655440000",
  "period": 12,
  "startDate": "2026-02-01",
  "drivers": ["driver-uuid-1", "driver-uuid-2"],
  "carOwnerId": "owner-uuid",
  "legalEntityId": null,
  "directExpenseAccount": false
}
```

**Response:** `InsuranceSDKOffersDTO`
```json
{
  "hasActiveRca": false,
  "expirationDateRca": null,
  "errorMessage": null,
  "sendAnalytics": true,
  "offers": [{
    "uuid": "offer-uuid-1",
    "name": "Euroins",
    "price": 1250.50,
    "discharge": 500.00,
    "pid": "PID123",
    "infoCv": "Info text",
    "insurerOfferId": "EI-2026-001",
    "insurerClass": "B0",
    "insurerCommission": 15.5,
    "logoUrl": "https://...",
    "calculatedCommission": 187.58,
    "offerValidity": "2026-01-20",
    "referencePremium": 1100.00,
    "distributionExpenses": 150.50,
    "installmentPayment": "SINGLE",
    "order": 1,
    "shouldHighlight": true,
    "directExpenseAccount": false
  }]
}
```

---

### POST /sdk/rca/offers
**Controller:** `OffersEndpoint:102`

**Request:** `InsuranceSDKSaveOfferDTO`
```json
{
  "uuid": "offer-uuid-1"
}
```

**Response:** `InsuranceSDKRcaDTO`
```json
{
  "uuid": "rca-uuid-1",
  "name": "Euroins",
  "price": 1250.50,
  "isDirectDebit": false,
  "issuedPago": true,
  "period": 12,
  "startDate": "2026-02-01",
  "endDate": "2027-01-31",
  "policyNumber": null,
  "editable": true,
  "opDetails": {}
}
```

---

### GET /sdk/rca/offers/requests
**Controller:** `OffersEndpoint:176`

**Query Params:**
- `rcaRequestId`: Long (required)

**Response:** `DiscountedOffersDTO`
```json
{
  "carUuid": "car-uuid",
  "ownerUUID": "owner-uuid",
  "legalEntityUUID": null,
  "directExpense": false,
  "registrationNumber": "B123ABC",
  "insuranceStartDate": "2026-02-01",
  "insuranceEndDate": "2027-01-31",
  "insurancePeriod": 12,
  "driverList": ["driver-uuid-1"],
  "periodOffers": [DiscountedRcaSDKOfferDTO]
}
```

---

### GET /sdk/rca/discount
**Controller:** `RcaExperimentsEndpoints:24`

**Query Params:**
- `rcaDiscountId`: Long (required)

**Response:** `DiscountedOffersDTO` (same structure as above)

---

## Payment Domain

### POST /sdk/payment/authorization
**Controller:** `AuthorizationEndpoint:82`

**Headers:**
- `Country`: String (default: "RO")
- `User-Agent`: String (required)
- `Accept-Language`: String (optional)

**Request:** `PaymentRequest`
```json
{
  "id": "invoice-123",
  "type": "INVOICE",
  "cardId": 456,
  "paymentEntities": [
    {"id": "123", "amount": 150.50}
  ],
  "points": 0,
  "autoPayment": false,
  "paymentProcessor": "ROMCARD",
  "clientIpAddress": "192.168.1.1",
  "force3DS2": true,
  "pin": null,
  "challenge": null,
  "preauth": false
}
```

**PayableEntityType enum:** `INVOICE`, `PREPAY`, `VIGNETTE`, `INSURANCE`, `RCA`, `DONATION`, `TRAVEL`, `GAMING`, `SUBSCRIPTION`, `TAX`, `MONEY_TRANSFER`, `USER_PRODUCT`, `BRIDGE_TOLL`, `PAD`, `HOUSEHOLD`, `LOTO`

**Response:** `Map<String, Object>` (gateway form parameters)

---

### POST /sdk/payment/authorization/link
**Controller:** `AuthorizationEndpoint:185`

**Request:** `PaymentRequest` (same as above)

**Response:** `String` (Romcard payment URL)

---

### POST /sdk/payment/pay
**Controller:** `SaleEndpoint:106`

**Request:** `PaymentRequest` (same as above)

**Response:** `Collection<Transaction>`

---

### POST /sdk/payment/payment
**Controller:** `SaleEndpoint:174`

**Request:** `PaymentRequest` (with pin/challenge for security check)
```json
{
  "id": "invoice-123",
  "type": "INVOICE",
  "cardId": 456,
  "paymentEntities": [{"id": "123", "amount": 150.50}],
  "pin": "1234",
  "challenge": "response-to-challenge"
}
```

**Response:** One of:
- `PinResponse`: `{"code": "PIN_REQUIRED", "message": "Enter PIN", "remainingAttempts": 3}`
- `ChallengeResponse`: `{"code": "CHALLENGE_REQUIRED", "message": "Verify identity"}`
- `Collection<Transaction>`: on success

---

### POST /sdk/payment/payment/moneytransfer
**Controller:** `SaleEndpoint:189`

**Request:** `PaymentRequest`

**Response:** `MoneyTransferPayDTO`
```json
{
  "redirectUrl": "https://bank.example.com/3ds",
  "backUrl": "https://pago.ro/callback"
}
```

---

### POST /sdk/payment/pay/bulk
**Controller:** `SaleEndpoint:279`

**Request:** `List<PaymentRequest>`
```json
[
  {"id": "inv-1", "type": "INVOICE", "cardId": 456, "paymentEntities": [...]},
  {"id": "inv-2", "type": "INVOICE", "cardId": 456, "paymentEntities": [...]}
]
```

**Response:** `String` ("Payments processed!")

---

### GET /sdk/payment/cards
**Controller:** `CardEndpoint:76`

**Query Params:**
- `type`: String (default: "all")

**Response:** `List<CardDTO>`
```json
[{
  "id": 123,
  "order": "1",
  "cardInfo": "VISA **** 1234",
  "paymentProcessor": "ROMCARD",
  "type": "VISA",
  "defaultCard": true,
  "internalRef": "ref-123",
  "registerRef": "reg-456",
  "last4": "1234",
  "alias": "My Visa Card",
  "cardType": "CREDIT",
  "active": true,
  "ipayDeactivated": false,
  "expirationDate": 1735689600000,
  "cardStatus": "ACTIVE"
}]
```

---

### GET /sdk/payment/cards-new
**Controller:** `CardEndpoint:197`

**Response:** `List<CardDTO>` (same structure)

---

### PUT /sdk/payment/card/{cardId}/default
**Controller:** `CardEndpoint:269`

**Path Params:**
- `cardId`: Long (required)

**Response:** HTTP 200 OK

---

### DELETE /sdk/payment/card/{cardId}/default
**Controller:** `CardEndpoint:275`

**Path Params:**
- `cardId`: Long (required)

**Response:** HTTP 200 OK

---

### POST /sdk/payment/card/replace/{oldCardId}/{newCardId}
**Controller:** `CardEndpoint:287`

**Path Params:**
- `oldCardId`: Long (required)
- `newCardId`: Long (required)

**Response:** HTTP 200 OK or error

---

### DELETE /sdk/payment/card/remove/{cardId}
**Controller:** `CardEndpoint:305`

**Path Params:**
- `cardId`: Long (required)

**Response:** HTTP 200 OK

---

### PUT /sdk/payment/card/alias
**Controller:** `CardEndpoint:340`

**Request:** `Card` (partial)
```json
{
  "id": 123,
  "alias": "My New Card Name"
}
```

**Response:** `Card` (updated)

---

### POST /sdk/payment/reset
**Controller:** `ResetEndpoint:74`

**Request:** `List<ResetRequest>`
```json
[
  {"id": "123", "type": "INVOICE", "message": null},
  {"id": "456", "type": "VIGNETTE", "message": null}
]
```

**Response:** `List<ResetRequest>` (with updated message: "reset", "not found", "error")

---

### GET /sdk/payment/poll/{orderId}
**Controller:** `PaymentPollingEndpoint:21`

**Path Params:**
- `orderId`: String (required)

**Response:** `PaymentResponse`
```json
{
  "errorCode": null,
  "errorMessage": null,
  "order": "ORD-123456",
  "internalReference": "INT-789",
  "registerReference": "REG-012",
  "approval": "APPROVED",
  "type": "SALE",
  "cardInfo": "VISA **** 1234",
  "last4": "1234",
  "success": true,
  "duplicateCopy": false,
  "paymentProcessor": "ROMCARD",
  "processingDate": "2026-01-16T10:30:00Z",
  "cardExpirationDate": "2028-12-31",
  "cardholderName": "JOHN DOE"
}
```

---

### GET /sdk/payment/status/{type}/{id}
**Controller:** `StatusEndpoint:25`

**Path Params:**
- `type`: String (PayableEntityType name)
- `id`: String (required)

**Response:** `StatusDTO`
```json
{
  "status": "PAID",
  "errorCode": null,
  "bankResponse": {
    "code": "00",
    "message": "Approved"
  }
}
```

---

### POST /sdk/payment/limit/validation
**Controller:** `LimitEndpoint:24`

**Query Params:**
- `limitType`: String (required)

**Response:** Wrapped in `PagoDTO`

---

### GET /sdk/payment/payments
**Controller:** `PaymentsEndpoint:44`

**Query Params:**
- `page`: Integer (default: 0)
- `size`: Integer (default: 100)
- `start`: String (ISO date, optional)
- `end`: String (ISO date, optional)
- `showAll`: boolean (default: false)

**Response:** `List<TransactionDTO>`
```json
[{
  "type": "INVOICE",
  "id": 123,
  "payableEntityId": 456,
  "amount": 150.50,
  "status": "SUCCESS",
  "error": null,
  "errorCode": null,
  "cardId": 789,
  "timestamp": "2026-01-15T14:30:00Z",
  "locationId": 12,
  "points": 0,
  "rrn": "123456789012",
  "description": "Electric bill payment"
}]
```

---

### GET /sdk/payment/payment-details
**Controller:** `PaymentsEndpoint:57`

**Query Params:**
- `page`: Integer (default: 0)
- `size`: Integer (default: 100)
- `start`: String (ISO date)
- `end`: String (ISO date)
- `paymentEntityType`: String (default: "all")

**Response:** `List<TransactionDetailsDTO>`
```json
[{
  "id": 123,
  "amount": 150.50,
  "paidAmount": 150.50,
  "status": "SUCCESS",
  "cardId": 789,
  "points": 0,
  "paymentTimestamp": "2026-01-15T14:30:00Z",
  "paymentEntityType": "INVOICE",
  "payableEntityId": 456,
  "autoPayment": false,
  "invoice": {
    "providerName": "ENEL",
    "locationIdentifier": "123456",
    "invoiceRef": "INV-2026-001"
  },
  "bankResponse": {
    "code": "00",
    "message": "Approved"
  }
}]
```

---

### GET /sdk/payment/payment-details-v2
**Controller:** `PaymentsEndpoint:71`

**Query Params:**
- `page`: Integer (default: 0)
- `size`: Integer (default: 500)
- `paymentEntityType`: String (default: "all")

**Response:** `List<TransactionDetailsDTO>` (same structure)

---

### GET /sdk/payment/transactions
**Controller:** `TransactionsEndpoint:50`

**Query Params:**
- `page`: Integer (default: 0)
- `size`: Integer (default: 100)
- `start`: String (ISO 8601 offset date-time)
- `end`: String (ISO 8601 offset date-time)

**Response:** `List<TransactionDTO>` (same as /payments)

---

## Pago-Pay Domain

### GET /sdk/payments/accounts
**Controller:** `AccountEndpoints:27`

**Response:** `List<BankAccountDTO>`
```json
[{
  "iban": "RO49AAAA1B31007593840000",
  "alias": "Current Account",
  "balance": 5250.75,
  "accountHolderName": "John Doe"
}]
```

---

### GET /sdk/payments/pago/cards
**Controller:** `PagoTransactionEndpoints:116`

**Headers:**
- `Platform`: String (default: "Android")
- `AppId`: UUID (optional)

**Response:** `List<CardDTO>`
```json
[{
  "id": 123,
  "defaultCard": true,
  "alias": "My iPay Card",
  "cardType": "VISA",
  "active": true,
  "cardInfo": "VISA **** 5678",
  "last4": "5678",
  "cardIconUrl": "https://..."
}]
```

---

### POST /sdk/payments/pago/transactions
**Controller:** `PagoTransactionEndpoints:39`

**Request:** `PaymentRequestDTO`
```json
{
  "entityType": "INVOICE",
  "cardId": 123,
  "payableEntities": [
    {"id": "456", "amount": 200.00, "transactionId": null}
  ],
  "deviceFingerprint": {
    "userAgent": "Mozilla/5.0...",
    "os": "Android",
    "osversion": "13",
    "colorDepth": 24,
    "screenHeight": "1920",
    "screenWidth": "1080",
    "javaEnabled": false,
    "javascriptEnabled": true,
    "browserLanguage": "ro-RO",
    "browserTimeZone": "Europe/Bucharest",
    "browserTimeZoneOffset": -120,
    "ipAddress": "192.168.1.100"
  },
  "points": 0,
  "pin": null
}
```

**Response:** `PagoEntityTransactionDTO`
```json
{
  "card": CardDTO,
  "payableEntities": [{
    "id": "456",
    "status": "PENDING_3DS",
    "backUrl": "https://pago.ro/callback",
    "paymentScreen": null,
    "transactionId": 789
  }]
}
```

---

### GET /sdk/payments/pago/authorization
**Controller:** `PagoTransactionEndpoints:92`

**Query Params:** (from 3DS callback)
- Various processor-specific params as `Map<String, String>`

**Response:** `AuthorizationResponseConfirmationDTO`
```json
{
  "confirmation": "SUCCESS"
}
```

---

### GET /sdk/payments/pago/v2/authorization
**Controller:** `PagoTransactionEndpoints:104`

**Query Params:** Same as above

**Response:** `AuthorizationResponseConfirmationDTO`

---

### DELETE /sdk/payments/pago/cards/{id}
**Controller:** `PagoTransactionEndpoints:160`

**Path Params:**
- `id`: Long (required)

**Response:** `Long` (deleted card ID)

---

### POST /sdk/payments/transactions
**Controller:** `TransactionEndpoints:37` (DEPRECATED)

**Request:** `PayableEntitiesDTO`
```json
{
  "entityType": "INVOICE",
  "payableEntities": [
    {"id": "123", "amount": 100.00}
  ],
  "bankAccount": {
    "iban": "RO49AAAA1B31007593840000"
  },
  "bundleId": "com.pago.app",
  "signId": "sign-123"
}
```

**Response:** `BCRPayResponse`

---

### POST /sdk/payments/transactions/{entity}/status
**Controller:** `TransactionEndpoints:51` (DEPRECATED)

**Path Params:**
- `entity`: String (required)

**Request:** `List<PartnerPayableEntityDTO>`
```json
[
  {"id": 123, "amount": 100.00}
]
```

**Response:** `EntityTransactionDTO`
```json
{
  "payableEntities": [PaymentEntityDTO]
}
```

---

### POST /sdk/payments/upromania/transactions
**Controller:** `UpRomaniaTransactionEndpoints:47` (DEPRECATED)

**Request:** `PaymentRequestDTO` (same as pago/transactions)

**Response:** `PagoEntityTransactionDTO`

---

### GET /sdk/payments/upromania/cards
**Controller:** `UpRomaniaTransactionEndpoints:81` (DEPRECATED)

**Response:** `List<CardDTO>`

---

### POST /sdk/payments/freemium/{id}/{auto}
**Controller:** `FreemiumEndpoints:25`

**Path Params:**
- `id`: long (required)
- `auto`: boolean (required)

**Response:** `FreemiumTransactionResponseDTO`
```json
{
  "transactionId": 12345
}
```

---

### GET /sdk/payments/freemium/transaction/{id}
**Controller:** `FreemiumEndpoints:37`

**Path Params:**
- `id`: long (required)

**Response:** `FreemiumTransactionStatusResponseDTO`
```json
{
  "status": "SUCCESS"
}
```

---

## Insurance Domain

### GET /sdk/insurance/houses
**Controller:** `HouseEndpoints:27`

**Response:** `List<HouseDTO>`
```json
[{
  "houseId": 123,
  "addressString": "Str. Victoriei 10, Bucuresti",
  "houseName": "Apartament principal",
  "icon": "house",
  "expirationDate": "2026-12-31",
  "startDate": "2026-01-01",
  "completed": true,
  "padDetails": PadDetails,
  "houseHoldDetails": HouseholdDetails
}]
```

---

### GET /sdk/insurance/houses/{houseId}
**Controller:** `HouseEndpoints:36`

**Path Params:**
- `houseId`: long (required)

**Response:** `HouseDetailsDTO`
```json
{
  "houseId": 123,
  "addressId": 456,
  "constructionYear": 2010,
  "constructionTypeId": 1,
  "houseSurface": 75.5,
  "houseStructureId": 2,
  "housingTypeId": 1,
  "heightRegimeId": 3,
  "roomsNumber": 3,
  "houseDestinationId": 1,
  "cessionId": null,
  "cessionOptionsId": null,
  "personId": 789,
  "legalEntityId": null,
  "completed": true,
  "ownerAddressId": 456,
  "padDetails": PadDetailsDTO,
  "householdDetailsDTO": HouseholdDetailsDTO
}
```

---

### POST /sdk/insurance/houses
**Controller:** `HouseEndpoints:47`

**Request:** `HouseRequestDTO`
```json
{
  "houseId": null,
  "addressId": 456,
  "constructionYear": 2010,
  "constructionTypeId": 1,
  "houseSurface": 75.5,
  "houseStructureId": 2,
  "housingTypeId": 1,
  "heightRegimeId": 3,
  "roomsNumber": 3,
  "houseDestinationId": 1,
  "personId": 789,
  "padDetails": {
    "insuredValue": 50000,
    "deductible": 500
  }
}
```

**Response:** `HouseDetailsDTO`

---

### DELETE /sdk/insurance/houses/{houseId}
**Controller:** `HouseEndpoints:70`

**Path Params:**
- `houseId`: long (required)

**Response:** HTTP 200 OK

---

### GET /sdk/insurance/cessions
**Controller:** `CessionEndpoint:22`

**Response:** `List<CessionDTO>`
```json
[{
  "id": 1,
  "cessionName": "BCR",
  "cessionCui": "RO1234567",
  "county": "Bucuresti",
  "city": "Sector 1",
  "streetTypeId": 1,
  "streetName": "Calea Victoriei",
  "cessionShortName": "BCR"
}]
```

---

### POST /sdk/insurance/cessions
**Controller:** `CessionEndpoint:29`

**Request:** `CessionDTO` (same structure as response)

**Response:** `CessionDTO`

---

### DELETE /sdk/insurance/cessions/{cessionId}
**Controller:** `CessionEndpoint:36`

**Path Params:**
- `cessionId`: long (required)

**Response:** HTTP 200 OK

---

### POST /sdk/insurance/travel/offers
**Controller:** `TravelEndpoint:80`

**Request:** `TravelRequestDTO`
```json
{
  "startDate": "2026-03-01",
  "insuranceDuration": 14,
  "travelScope": 1,
  "destinationCountry": 40,
  "insuranceProgram": "STANDARD",
  "saEei": 50000,
  "saLuggage": 1000,
  "recreationalSport": false,
  "transit": false,
  "travelType": "INDIVIDUAL",
  "insuranceType": "SINGLE_TRIP",
  "persons": [123, 456]
}
```

**Response:** `List<TravelRequestResponseDTO>`
```json
[{
  "secToWait": 0,
  "remarks": null,
  "responseTimeSec": 1.5,
  "errorWs": null,
  "personId": 123,
  "offers": [{
    "id": 1,
    "price": 45.50,
    "currency": "EUR",
    "insuranceProgram": "STANDARD",
    "saEei": "50000",
    "saLuggage": "1000",
    "recreationalSport": false,
    "linkTc": "https://...",
    "productType": "TRAVEL",
    "statusResponse": true,
    "name": "Allianz Travel"
  }]
}]
```

---

### POST /sdk/insurance/travel/request-deliver-policy
**Controller:** `OffersEndpoint:109`

**Request:** `EmailRequest`
```json
{
  "entityId": [123],
  "emailEntityType": "TRAVEL",
  "emailTo": "user@example.com",
  "reconfirmation": false,
  "locale": "ro_RO"
}
```

**Response:** HTTP 200 OK

---

### POST /sdk/insurance/household
**Controller:** `HouseholdEndpoint:58`

**Request:** `PadOfferRequestDTO`
```json
{
  "houseId": 123
}
```

**Response:** `HouseHoldRequestResponseDTO`
```json
{
  "error": null,
  "info": null,
  "houseHoldOfferDTOList": [{
    "id": 1,
    "name": "Groupama",
    "productName": "Casa Mea",
    "packageType": "STANDARD",
    "houseHoldPremium": 250.00,
    "currency": "RON",
    "houseHoldOfferCode": "GR-2026-001",
    "statusResponse": "SUCCESS"
  }]
}
```

---

### GET /sdk/insurance/config
**Controller:** `ConfigEndpoint:141`

**Response:** JSON Object with configuration data

---

## Vignette Domain

### GET /sdk/vignette/
**Controller:** `VignetteEndpoint:43`

**Response:** `List<VignetteCarDto>`
```json
[{
  "carId": 123,
  "vin": "WVWZZZ3CZWE123456",
  "registrationNumber": "B123ABC",
  "vehicleCategoryId": 1,
  "vehicleCategory": "Autoturism",
  "carUuid": "car-uuid-123",
  "registrationCountryId": 1,
  "details": "VW Golf 2020",
  "logoUrl": "https://...",
  "carCompleted": true,
  "nextVignetteStartInterval": {
    "start": "2026-02-01",
    "end": "2026-02-28"
  },
  "vignettes": [VignetteDto]
}]
```

---

### GET /sdk/vignette/all-data
**Controller:** `VignetteEndpoint:60`

**Response:** `VignetteAllDataDto`
```json
{
  "vignetteChargeDetails": [{
    "id": 1,
    "vehicleCategoryId": 1,
    "validityId": 1,
    "priceEuro": 3.00,
    "priceLei": 15.00
  }],
  "vehicleCategories": [{
    "id": 1,
    "name": "Autoturism sub 3.5t"
  }],
  "vignetteValidity": [{
    "id": 1,
    "name": "7 zile",
    "days": 7
  }]
}
```

---

### POST /sdk/vignette/
**Controller:** `VignetteEndpoint:74`

**Request:** `VignetteRequestDto`
```json
{
  "vignetteChargeDetailId": 5,
  "legalEntityId": null,
  "carId": 123,
  "startDate": "2026-02-01",
  "sendExpirationNotification": true,
  "email": "user@example.com"
}
```

**Response:** `VignetteDetailDto`
```json
{
  "idVignette": 456,
  "carId": 123,
  "vehicleCategory": "Autoturism",
  "registrationNumber": "B123ABC",
  "vin": "WVWZZZ3CZWE123456",
  "registrationCountry": "Romania",
  "startDate": "2026-02-01",
  "validity": "12 luni",
  "amountEuro": "28.00",
  "amountLei": "139.00",
  "amount": 139.00
}
```

---

### DELETE /sdk/vignette/{id}
**Controller:** `VignetteEndpoint` (reset endpoint)

**Path Params:**
- `id`: Long (required)

**Response:** HTTP 200 OK

---

### PUT /sdk/vignette/{id}
**Controller:** `VignetteEndpoint:96`

**Path Params:**
- `vignetteId`: Long (required)

**Response:** `VignetteDetailDto`

---

## POS-API Domain

### GET /pos_v1_1/account/{uri}/{posUUID}/{ownAccount}
**Controller:** `AccountEndpoint:194`

**Path Params:**
- `uri`: String (required)
- `posUUID`: String (required)
- `ownAccount`: Boolean (required)

**Response:** `List<MobileAccount>`
```json
[{
  "id": 123,
  "username": "user@provider.com",
  "password": null,
  "isRetryNeeded": false,
  "uri": "enel",
  "smsCode": null,
  "loginInfo": null,
  "lastCrawl": "2026-01-15T10:00:00Z"
}]
```

---

### POST /pos_v1_1/account/{uri}/{id}
**Controller:** `AccountEndpoint`

**Path Params:**
- `uri`: String (required)
- `id`: Long (required)

**Response:** Account registration result

---

### DELETE /pos_v1_1/account/{uri}/{id}
**Controller:** `AccountEndpoint:152`

**Path Params:**
- `uri`: String (required)
- `id`: Long (required)

**Response:** HTTP 200 OK or 404 Not Found

---

### POST /pos_v1_1/account/2fa
**Controller:** `AccountEndpoint:362`

**Request:** `MobileAccount`
```json
{
  "id": 123,
  "username": "user@provider.com",
  "uri": "enel",
  "smsCode": "123456"
}
```

**Response:** `PagoDTO<String>` (token)

---

### PUT /pos_v1_1/account/2fa
**Controller:** `AccountEndpoint:349`

**Request:** `MobileAccount` (same structure)

**Response:** `PagoDTO<String>`

---

### GET /pos_v1_1/account/validate
**Controller:** `AccountEndpoint:175`

**Query Params:**
- `uri`: String (optional)

**Response:** `List<MobileAccount>`

---

### PUT /pos_v1_1/account/validate
**Controller:** `AccountEndpoint:305`

**Request:** `MobileAccount`

**Response:** HTTP 200/400/404

---

### GET /pos_v1_1/register-device
**Controller:** `EnrolmentEndpoint:773`

**Request:** `DeviceInfo`
```json
{
  "phoneId": "device-id-123",
  "mac": "AA:BB:CC:DD:EE:FF",
  "username": "user@example.com",
  "grantType": "password"
}
```

**Response:** HTTP 200

---

### POST /pos_v1_1/referral-code/{posUUID}
**Controller:** `EnrolmentEndpoint:286`

**Path Params:**
- `posUUID`: String (required)

**Response:** `Map<String, String>`
```json
{
  "code": "REF123ABC"
}
```

---

### PUT /pos_v1_1/referrer-code/{posUUID}
**Controller:** `EnrolmentEndpoint:297`

**Path Params:**
- `posUUID`: String (required)

**Request:** `Map<String, String>`
```json
{
  "code": "REF123ABC"
}
```

**Response:** HTTP 200

---

### POST /pos_v1_1/referee-reminders/{posUUID}/{refereeId}
**Controller:** `EnrolmentEndpoint:761`

**Path Params:**
- `posUUID`: String (required)
- `refereeId`: Long (required)

**Response:** HTTP 200

---

### GET /pos_v1_1/valid-device/{phoneId}/{mac}
**Controller:** `EnrolmentEndpoint:788`

**Path Params:**
- `phoneId`: String (required)
- `mac`: String (required)

**Response:** `ValidDevice`
```json
{
  "isValid": true,
  "createdAccounts": [{
    "username": "user@example.com",
    "grantType": "password",
    "createdAt": 1705312800000
  }]
}
```

---

### POST /pos_v1_1/ocr/new
**Controller:** `OCREndpoint:22`

**Request:** `byte[]` (binary image content)

**Response:** `Long` (OCR Data ID)

---

### GET /pos_v1_1/ocr/download/{ocdDataId}
**Controller:** `OCREndpoint:56`

**Path Params:**
- `ocdDataId`: Long (required)

**Response:** `byte[]` (application/octet-stream)

---

### GET /pos_v1_1/processes
**Controller:** `FlowsEndpoint:49`

**Response:** `List<FlowProcessDto>`
```json
[{
  "flowProcessId": 1,
  "params": {"key": "value"},
  "flowDefinitionId": 10,
  "providerId": 5,
  "nextStep": 2,
  "active": true,
  "username": "user@example.com"
}]
```

---

## Subscriptions Domain

### POST /sdk/subscriptions/user/subscription
**Controller:** `SubscriptionsEndpoints:80`

**Request:** `UserSubscriptionRequest`
```json
{
  "subscriptionId": 2,
  "period": 12,
  "campaignId": null
}
```

**Response:** `UserSubscriptionDTO`
```json
{
  "userSubscriptionId": 123,
  "subscriptionId": 2,
  "availabilityStart": "01-01-2026",
  "availabilityEnd": "31-12-2026",
  "graceEnd": "15-01-2027",
  "period": 12,
  "active": true,
  "isBonus": false,
  "isFree": false,
  "renewal": true,
  "monthlyInvoices": 100,
  "usedPayments": 25,
  "premiumSuppliers": 50,
  "remainingPremiumSuppliers": 25,
  "premiumPayments": 100,
  "remainingPremiumPayments": 75,
  "subscriptionMonth": 1,
  "status": "ACTIVE",
  "campaignId": null,
  "grace": {
    "status": "NONE",
    "subscriptionId": 2,
    "usedPayments": 0,
    "premiumSuppliers": 0
  }
}
```

---

### DELETE /sdk/subscriptions/user/subscription/{id}
**Controller:** `SubscriptionsEndpoints:160`

**Path Params:**
- `id`: Long (required)

**Response:** `UserSubscriptionDTO` (cancelled subscription)

---

### PUT /sdk/subscriptions/user/subscription/{id}
**Note:** This endpoint was not found. Use `PUT /subscriptions/salt/status` instead.

---

## Ecommerce Domain

### GET /sdk/ecommerce/order-details/{orderUuid}
**Controller:** `ECommerceEndpoint:32`

**Path Params:**
- `orderUuid`: UUID (required)

**Response:** `OrderDTO`
```json
{
  "id": 123,
  "uuid": "550e8400-e29b-41d4-a716-446655440000",
  "amount": 299.99,
  "details": "Online purchase - Electronics",
  "partnerId": 5,
  "comerciantName": "TechStore",
  "logoImageUrl": "https://...",
  "orderTypeId": 1
}
```

---

### GET /sdk/ecommerce/status/{orderId}
**Controller:** `ECommerceEndpoint:39`

**Path Params:**
- `orderId`: Long (required)

**Response:** `OrderStatusDTO`
```json
{
  "id": 123,
  "status": "PAID",
  "errorCode": null
}
```

---

## Common Response Wrapper

All endpoints return responses wrapped in `PagoDTO`:
```json
{
  "error": false,
  "errorMsg": null,
  "errorScreen": null,
  "data": { /* actual response */ }
}
```

Error response:
```json
{
  "error": true,
  "errorMsg": "Error message for user",
  "errorScreen": {
    "title": "Error Title",
    "message": "Detailed error message",
    "type": "ERROR"
  },
  "data": null
}
```
