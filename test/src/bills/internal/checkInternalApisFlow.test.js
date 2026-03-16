import { readFileSync } from 'fs';
import { join } from 'path';
import ApiHelper from '../../utils/apiHelper.js';
import { expect } from 'chai';
import ApiClient from '../../utils/apiClient.js';
import AuthDataResolver from '../../utils/authDataResolver.js';

describe('Check internal rest api validation tests', function() {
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

    it('should refresh account', async function() {
        // Skip: Internal endpoint requires admin/internal permissions not available with SDK credentials
        this.skip();

        const refreshAccountRequestPath = join(process.cwd(), 'test/res/data/bills/refreshAccountRequest.json');
        const refreshAccountRequest = JSON.parse(readFileSync(refreshAccountRequestPath, 'utf8'));
        const schemaPath = join(process.cwd(), 'test/schema/sdk/sdkRefreshAccountResponse.json');
        const refreshAccountResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.post('/sdk/bills/internal/accounts/refresh', refreshAccountRequest);
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);

            const validationResult = client.validateResponse(refreshAccountResponseSchema, response);
            expect(validationResult).to.be.true;
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error refreshing account: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });
});
