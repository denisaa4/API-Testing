import ApiHelper from '../../utils/apiHelper.js';
import { expect } from 'chai';
import ApiClient from '../../utils/apiClient.js';
import AuthDataResolver from '../../utils/authDataResolver.js';
import { readFileSync } from 'fs';
import { join } from 'path';

describe('Loto - POST /payment/post-payment-updates', function() {
    const requestPath = join(process.cwd(), 'test/res/data/loto/postPaymentUpdateRequest.json');
    let client;

    before(async function() {
        // Perform authentication
        const pagoAppClient = new ApiClient(true);
        const authClient = new ApiHelper(pagoAppClient);
        const authTokenRequest = AuthDataResolver.getAuthRequest('loto');
        const authResponse = await authClient.post(`${pagoAppClient.host}/authentication/uaa/oauth/token`, authTokenRequest, true);
        global.accessToken = authResponse.access_token;

        // Initialize client for tests
        const apiClient = new ApiClient();
        client = new ApiHelper(apiClient);
    });

    it('should update payment transaction status', async function() {
        const request = JSON.parse(readFileSync(requestPath, 'utf8'));

        const response = await client.post('/pago-loto/payment/post-payment-updates', request);

        // API returns 200 with empty string body on success
        expect(response).to.equal('');
    });

    it('should return error with missing required fields', async function() {
        const invalidRequest = {};

        try {
            await client.post('/pago-loto/payment/post-payment-updates', invalidRequest);
            expect.fail('Expected error for empty request body');
        } catch (error) {
            // API returns 500 for empty/invalid body
            expect(error.response).to.exist;
            expect([400, 422, 500]).to.include(error.response.status);
        }
    });
});
