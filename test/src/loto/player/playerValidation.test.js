import ApiHelper from '../../utils/apiHelper.js';
import { expect } from 'chai';
import ApiClient from '../../utils/apiClient.js';
import AuthDataResolver from '../../utils/authDataResolver.js';
import { readFileSync } from 'fs';
import { join } from 'path';

describe('Loto - GET /player (validation)', function() {
    const schemaPath = join(process.cwd(), 'test/schema/loto/playerValidationResponse.json');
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

    it('should validate player with valid headers', async function() {
        const headers = {
            'Accept-Language': 'ro-RO',
            'Platform': 'WEB'
        };

        const response = await client.get('/pago-loto/player', {}, headers);

        expect(response).to.have.property('error', false);
        expect(response).to.have.property('errorMsg', null);
        expect(response).to.have.property('data');

        const playerData = response.data;
        expect(playerData).to.exist;
        expect(playerData).to.have.property('isProfileComplete').that.is.a('boolean');

        // Validate against schema
        const schema = JSON.parse(readFileSync(schemaPath, 'utf8'));
        const validationResult = client.validateResponse(schema, playerData);
        expect(validationResult).to.be.true;
    });

});
