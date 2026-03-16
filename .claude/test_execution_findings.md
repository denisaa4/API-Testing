# Test Plan Execution & Findings

I have executed the test plan with focus on Pago and SDKs, after fixing an authentication issue in `ApiClient`.

## 1. ApiClient Fix
**Issue**: `ApiClient` was incorrectly detecting `sdk.staging` (hosted on `sdk.dev.cloud.pago.ro`) as a "Pago App" environment, forcing `Authorization: Bearer` which resulted in 401 errors for SDK services.
**Fix**: Updated `test/src/utils/apiClient.js` to exclude `sdk` domains from Pago App detection.
```javascript
this.isPagoApp = this.host.includes('pago.cloud') && !this.host.includes('sdk');
```
**Verification**: Verified by running `bills` (SDK) tests which successfully authenticated and ran.

## 2. Test Execution Summary

| Suite | Env | Status | Findings |
|-------|-----|--------|----------|
| **Warmup** | SDK | ✅ Passed | Auth & Connectivity working. |
| **Bills** | SDK | ⚠️ Mixed | **Auth Passed**. Some endpoints returned 404 (likely missing test data/IDs). |
| **Ecommerce** | SDK | ⏩ Skipped | Authenticated but skipped due to missing test data (as requested). |
| **UAA** | SDK | ❌ Failed | **Auth Failed**. Endpoint `/uaa/profile` rejects SDK Service Token (401). Likely requires User OAuth token. |
| **POS** | SDK | ❌ Failed | **Auth Failed**. Endpoints `/pos_v1_1/*` reject SDK Service Token (401). |
| **Pago** | Pago | ⚠️ Mixed | **OAuth Tests Passed**. Tests using `/authentication/uaa/oauth/token` got tokens. Tests using `/api/auth/token` (Legacy/SDK style) failed 401. |

## 3. Key Issues Identified

### Authentication Inconsistency
There are two distinct authentication flows, and many tests are using the wrong one for their target service/environment:
1.  **SDK Auth** (`POST /api/auth/token`): Works for Bills, RCA, etc. on SDK env.
    *   Used by `bills` (Success).
    *   Used by `pago` tests (Fail - Pago env rejects this).
2.  **User OAuth** (`POST /authentication/uaa/oauth/token`): Works for Pago App.
    *   Used by `checkPagoAppAccountsValid.test.js` (Success).
    *   Likely REQUIRED for `uaa` and `pos` tests but they are currently configured to use SDK Auth.

### Missing Data
Many 404s in `bills` tests suggest that hardcoded IDs (e.g. subscription ID `1451066`) are missing in the staging environment.

## Recommendations
1.  **Refactor Auth in Tests**: Update `uaa` and `pos` tests to use the User OAuth flow instead of SDK Auth.
2.  **Standardize Pago Tests**: specific Pago App tests (`checkPaymentAccounts...`) should use the valid OAuth flow.
3.  **Update Test Data**: Externalize IDs to config or `.env` rather than hardcoding.
