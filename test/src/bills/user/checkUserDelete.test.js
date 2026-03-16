import { readFileSync } from 'fs';
import { join } from 'path';
import ApiHelper from '../../utils/apiHelper.js';
import { expect } from 'chai';
import ApiClient from '../../utils/apiClient.js';
import AuthDataResolver from '../../utils/authDataResolver.js';

describe('Check user delete rest api validation tests', function() {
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

    it('should delete user data', async function() {
        // This test is destructive - only run if explicitly configured
        const allowUserDelete = process.env.ALLOW_USER_DELETE === 'true';
        if (!allowUserDelete) {
            this.skip(); // Skip destructive test unless explicitly enabled
        }

        const schemaPath = join(process.cwd(), 'test/schema/sdk/sdkEmptyBodyResponse.json');
        const emptyBodyResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.delete('/sdk/bills/user', '');
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);

            const validationResult = client.validateResponse(emptyBodyResponseSchema, response);
            expect(validationResult).to.be.true;
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error deleting user: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });

    it('should delete user by client ID', async function() {
        // This test is destructive - only run if explicitly configured
        const allowUserDelete = process.env.ALLOW_USER_DELETE === 'true';
        const testClientId = process.env.TEST_CLIENT_ID;
        if (!allowUserDelete || !testClientId) {
            this.skip(); // Skip destructive test unless explicitly enabled
        }

        const schemaPath = join(process.cwd(), 'test/schema/sdk/sdkEmptyBodyResponse.json');
        const emptyBodyResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.delete('/sdk/bills/user/', testClientId);
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);

            const validationResult = client.validateResponse(emptyBodyResponseSchema, response);
            expect(validationResult).to.be.true;
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error deleting user by client ID: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });
});
