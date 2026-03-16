import ApiHelper from '../../utils/apiHelper.js';
import { expect } from 'chai';
import ApiClient from '../../utils/apiClient.js';
import AuthDataResolver from '../../utils/authDataResolver.js';
import { readFileSync } from 'fs';
import { join } from 'path';

describe('Loto - GET /profile', function() {
    const schemaPath = join(process.cwd(), 'test/schema/loto/profileResponse.json');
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

    it('should get profile without personUuid', async function() {
        const response = await client.get('/pago-loto/profile');

        expect(response).to.have.property('error', false);
        expect(response).to.have.property('data');

        const profileData = response.data;
        expect(profileData).to.exist;
        expect(profileData).to.be.an('object');

        const schema = JSON.parse(readFileSync(schemaPath, 'utf8'));
        const validationResult = client.validateResponse(schema, profileData);
        expect(validationResult).to.be.true;
    });

    it('should get profile with valid personUuid', async function() {
        if (!global.lotoPersonUuid) {
            this.skip('No personUuid available - run POST /profile test first');
        }

        const response = await client.get(`/pago-loto/profile?personUuid=${global.lotoPersonUuid}`);

        expect(response).to.have.property('error', false);
        expect(response).to.have.property('data');

        const profileData = response.data;
        expect(profileData).to.exist;
        expect(profileData).to.have.property('uuid');
        expect(profileData).to.have.property('firstName');
        expect(profileData).to.have.property('lastName');
        expect(profileData).to.have.property('cnp');

        const schema = JSON.parse(readFileSync(schemaPath, 'utf8'));
        const validationResult = client.validateResponse(schema, profileData);
        expect(validationResult).to.be.true;
    });

    it('should handle invalid personUuid', async function() {
        const invalidUuid = 'invalid-uuid-12345';

        try {
            await client.get(`/pago-loto/profile?personUuid=${invalidUuid}`);
            expect.fail('Expected API to reject invalid UUID');
        } catch (error) {
            expect(error.response).to.exist;
            expect([400, 404]).to.include(error.response.status);
        }
    });
});
