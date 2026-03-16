import { readFileSync } from 'fs';
import { join } from 'path';
import ApiHelper from '../../utils/apiHelper.js';
import { expect } from 'chai';
import ApiClient from '../../utils/apiClient.js';
import AuthDataResolver from '../../utils/authDataResolver.js';

describe('Check notifications rest api validation tests', function() {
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

    it('should get list of users with new bills', async function() {
        // Skip: This endpoint requires admin/internal permissions not available with SDK credentials
        this.skip();

        const notificationsRequestPath = join(process.cwd(), 'test/res/data/bills/notificationsRequest.json');
        const notificationsRequest = JSON.parse(readFileSync(notificationsRequestPath, 'utf8'));
        const schemaPath = join(process.cwd(), 'test/schema/sdk/sdkNotificationsResponse.json');
        const notificationsResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.post('/api/bills/notifications', notificationsRequest);
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);

            const validationResult = client.validateResponse(notificationsResponseSchema, response);
            expect(validationResult).to.be.true;
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error getting list of users with new bills: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });
    it('should get list of users with accounts having due bills', async function() {
        // Skip: This endpoint requires admin/internal permissions not available with SDK credentials
        this.skip();

        const notificationsRequestPath = join(process.cwd(), 'test/res/data/bills/notificationsRequest.json');
        const notificationsRequest = JSON.parse(readFileSync(notificationsRequestPath, 'utf8'));
        const schemaPath = join(process.cwd(), 'test/schema/sdk/sdkNotificationsResponse.json');
        const notificationsResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.post('/api/bills/notifications/due', notificationsRequest);
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);

            const validationResult = client.validateResponse(notificationsResponseSchema, response);
            expect(validationResult).to.be.true;
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error getting list of users with accounts having due bills: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });
});
