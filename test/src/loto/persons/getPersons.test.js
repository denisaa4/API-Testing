import ApiHelper from '../../utils/apiHelper.js';
import { expect } from 'chai';
import ApiClient from '../../utils/apiClient.js';
import AuthDataResolver from '../../utils/authDataResolver.js';
import { readFileSync } from 'fs';
import { join } from 'path';

describe('Loto - GET /persons', function() {
    const schemaPath = join(process.cwd(), 'test/schema/loto/personsResponse.json');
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

    it('should get list of persons', async function() {
        const response = await client.get('/pago-loto/persons');

        expect(response).to.have.property('error', false);
        expect(response).to.have.property('data');

        const actualData = response.data;

        expect(actualData).to.exist;
        expect(actualData).to.be.an('array');

        if (actualData.length > 0) {
            const schema = JSON.parse(readFileSync(schemaPath, 'utf8'));
            const validationResult = client.validateResponse(schema, actualData[0]);
            expect(validationResult).to.be.true;
        }
    });
});
