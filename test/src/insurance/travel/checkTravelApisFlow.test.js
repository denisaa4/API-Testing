import { readFileSync } from 'fs';
import { join } from 'path';
import ApiHelper from '../../utils/apiHelper.js';
import { expect } from 'chai';
import ApiClient from '../../utils/apiClient.js';
import AuthDataResolver from '../../utils/authDataResolver.js';

let sdkClient;
let client;

describe('Check insurance travel rest api validation tests', function() {
    it('should login and get token', async function() {
        sdkClient = new ApiClient(true);
        client = new ApiHelper(sdkClient);

        const authTokenRequest = AuthDataResolver.getAuthRequest('bills');
        const schemaPath = join(process.cwd(), 'test/schema/sdk/sdkAuthResponse.json');
        const authResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.post(`${sdkClient.host}/api/auth/token`, authTokenRequest);
            expect(response).to.have.property('accessToken');
            global.accessToken = response.accessToken;

            const validationResult = client.validateResponse(authResponseSchema, response);
            expect(validationResult).to.be.true;
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error during authentication: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });

    it('should get travel offers', async function() {
        sdkClient = new ApiClient();
        client = new ApiHelper(sdkClient);

        const schemaPath = join(process.cwd(), 'test/schema/insurance/travelOffersResponse.json');
        const travelOffersResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.get(`${sdkClient.host}/sdk/insurance/travel/offers`, {});
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);

            const validationResult = client.validateResponse(travelOffersResponseSchema, response);
            expect(validationResult).to.be.true;
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error getting travel offers: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });

    it('should deliver travel policy', async function() {
        const testPolicyId = process.env.TEST_TRAVEL_POLICY_ID;
        if (!testPolicyId) {
            this.skip(); // Skip if no test policy ID configured
        }

        sdkClient = new ApiClient();
        client = new ApiHelper(sdkClient);

        const deliverPolicyRequestPath = join(process.cwd(), 'test/res/data/insurance/deliverPolicyRequest.json');
        const deliverPolicyRequest = JSON.parse(readFileSync(deliverPolicyRequestPath, 'utf8'));
        const schemaPath = join(process.cwd(), 'test/schema/insurance/deliverPolicyResponse.json');
        const deliverPolicyResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.post(`${sdkClient.host}/sdk/insurance/travel/deliver-policy`, deliverPolicyRequest);
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);

            const validationResult = client.validateResponse(deliverPolicyResponseSchema, response);
            expect(validationResult).to.be.true;
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error delivering travel policy: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });
});
