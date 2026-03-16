import { readFileSync } from 'fs';
import { join } from 'path';
import ApiHelper from '../utils/apiHelper.js';
import { expect } from 'chai';
import ApiClient from '../utils/apiClient.js';
import AuthDataResolver from '../utils/authDataResolver.js';

describe('RCA SDK AuthRequest', function() {
    it('should get an auth token', async function() {
        const authTokenRequest = AuthDataResolver.getAuthRequest('rca');

        var sdkClient = new ApiClient(true)
        var client = new ApiHelper(sdkClient);

        try {
            const response = await client.post(`${sdkClient.host}/api/auth/token`, authTokenRequest)
            expect(response).to.have.property('accessToken');
            global.accessToken = response.accessToken;
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error during authentication: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });
});
