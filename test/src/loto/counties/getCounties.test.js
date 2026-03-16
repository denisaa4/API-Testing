import ApiHelper from '../../utils/apiHelper.js';
import { expect } from 'chai';
import ApiClient from '../../utils/apiClient.js';
import AuthDataResolver from '../../utils/authDataResolver.js';
import { readFileSync } from 'fs';
import { join } from 'path';

describe('Loto - GET /sdk/rca/static/counties', function() {
    const schemaPath = join(process.cwd(), 'test/schema/loto/countiesResponse.json');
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

    it('should get list of counties with cities', async function() {
        const response = await client.get('/sdk/rca/static/counties');

        expect(response).to.have.property('error', false);
        expect(response).to.have.property('data');

        const counties = response.data;
        expect(counties).to.be.an('array').and.is.not.empty;

        // Validate county structure
        const firstCounty = counties[0];
        expect(firstCounty).to.have.property('id').that.is.a('number');
        expect(firstCounty).to.have.property('name').that.is.a('string');
        expect(firstCounty).to.have.property('cities').that.is.an('array').and.is.not.empty;

        // Validate city structure
        const firstCity = firstCounty.cities[0];
        expect(firstCity).to.have.property('id').that.is.a('number');
        expect(firstCity).to.have.property('name').that.is.a('string');

        // Validate against schema
        const schema = JSON.parse(readFileSync(schemaPath, 'utf8'));
        const validationResult = client.validateResponse(schema, counties);
        expect(validationResult).to.be.true;
    });
});
