import { readFileSync } from 'fs';
import { join } from 'path';
import ApiHelper from '../utils/apiHelper.js';
import { expect } from 'chai';
import ApiClient from '../utils/apiClient.js';
import AuthDataResolver from '../utils/authDataResolver.js';

let sdkClient;
let client;

describe('Check RCA offers rest api validation tests', function() {
    it('should login and get token', async function() {
        sdkClient = new ApiClient(true);
        client = new ApiHelper(sdkClient);

        const authTokenRequest = AuthDataResolver.getAuthRequest('rca');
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

    it('should create RCA offer request', async function() {
        sdkClient = new ApiClient();
        client = new ApiHelper(sdkClient);

        const offerRequestPath = join(process.cwd(), 'test/res/data/rca/createOfferRequest.json');
        const offerRequest = JSON.parse(readFileSync(offerRequestPath, 'utf8'));
        const schemaPath = join(process.cwd(), 'test/schema/sdk/sdkCreateRcaOfferResponse.json');
        const createOfferResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.post(`${sdkClient.host}/sdk/rca/offers`, offerRequest);
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);

            const validationResult = client.validateResponse(createOfferResponseSchema, response);
            expect(validationResult).to.be.true;

            // Store offer ID for subsequent tests
            if (response.data && response.data.offerId) {
                global.testOfferId = response.data.offerId;
            }
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error creating RCA offer: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });

    it('should update RCA offer', async function() {
        if (!global.testOfferId) {
            this.skip(); // Skip if no offer ID available
        }

        sdkClient = new ApiClient();
        client = new ApiHelper(sdkClient);

        const updateOfferRequestPath = join(process.cwd(), 'test/res/data/rca/updateOfferRequest.json');
        const updateOfferRequest = JSON.parse(readFileSync(updateOfferRequestPath, 'utf8'));
        const schemaPath = join(process.cwd(), 'test/schema/sdk/sdkUpdateRcaOfferResponse.json');
        const updateOfferResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.put(`${sdkClient.host}/sdk/rca/offers`, updateOfferRequest);
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);

            const validationResult = client.validateResponse(updateOfferResponseSchema, response);
            expect(validationResult).to.be.true;
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error updating RCA offer: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });

    it('should get RCA offer requests', async function() {
        sdkClient = new ApiClient();
        client = new ApiHelper(sdkClient);

        const schemaPath = join(process.cwd(), 'test/schema/sdk/sdkGetRcaOfferRequestsResponse.json');
        const offerRequestsResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.get(`${sdkClient.host}/sdk/rca/offers/requests`, {});
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);

            const validationResult = client.validateResponse(offerRequestsResponseSchema, response);
            expect(validationResult).to.be.true;
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error getting RCA offer requests: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });
});
