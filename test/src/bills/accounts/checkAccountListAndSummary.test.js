import { readFileSync } from 'fs';
import { join } from 'path';
import ApiHelper from '../../utils/apiHelper.js';
import { expect } from 'chai';
import ApiClient from '../../utils/apiClient.js';
import AuthDataResolver from '../../utils/authDataResolver.js';

describe('Check account list and summary rest api validation tests', function() {
    let client;

    before(async function() {
        // Perform authentication
        const authApiClient = new ApiClient(true);
        const authClient = new ApiHelper(authApiClient);
        const authTokenRequest = AuthDataResolver.getAuthRequest('bills');
        const authResponse = await authClient.post(`${authApiClient.host}/api/auth/token`, authTokenRequest);
        global.accessToken = authResponse.accessToken;

        // Initialize client for tests
        const apiClient = new ApiClient();
        client = new ApiHelper(apiClient);
    });

    it('should get list of all accounts', async function() {
        const schemaPath = join(process.cwd(), 'test/schema/sdk/sdkGetAccountsListResponse.json');
        const accountsListResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.get('/sdk/bills/accounts', {});
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);

            const validationResult = client.validateResponse(accountsListResponseSchema, response);
            expect(validationResult).to.be.true;

            // Store account ID if available for subsequent tests
            if (response.data && response.data.activeAccounts && response.data.activeAccounts.length > 0) {
                global.testBillsAccountId = response.data.activeAccounts[0].id;
            }
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error getting accounts list: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });

    it('should get accounts summary', async function() {
        const schemaPath = join(process.cwd(), 'test/schema/sdk/sdkGetAccountsSummaryResponse.json');
        const accountsSummaryResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.get('/sdk/bills/accounts/summary', {});
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);

            const validationResult = client.validateResponse(accountsSummaryResponseSchema, response);
            expect(validationResult).to.be.true;
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error getting accounts summary: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });
});
