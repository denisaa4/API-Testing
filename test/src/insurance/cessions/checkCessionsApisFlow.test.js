import { readFileSync } from 'fs';
import { join } from 'path';
import ApiHelper from '../../utils/apiHelper.js';
import { expect } from 'chai';
import ApiClient from '../../utils/apiClient.js';
import AuthDataResolver from '../../utils/authDataResolver.js';

let sdkClient;
let client;

describe('Check insurance cessions rest api validation tests', function() {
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

    it('should get cessions list', async function() {
        sdkClient = new ApiClient();
        client = new ApiHelper(sdkClient);

        const schemaPath = join(process.cwd(), 'test/schema/insurance/cessionsListResponse.json');
        const cessionsListResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.get(`${sdkClient.host}/sdk/insurance/cessions`, {});
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);

            const validationResult = client.validateResponse(cessionsListResponseSchema, response);
            expect(validationResult).to.be.true;

            // Store cession ID if available
            if (response.data && response.data.length > 0) {
                global.testCessionId = response.data[0].id;
            }
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error getting cessions list: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });

    it('should create cession', async function() {
        sdkClient = new ApiClient();
        client = new ApiHelper(sdkClient);

        const createCessionRequestPath = join(process.cwd(), 'test/res/data/insurance/createCessionRequest.json');
        const createCessionRequest = JSON.parse(readFileSync(createCessionRequestPath, 'utf8'));
        const schemaPath = join(process.cwd(), 'test/schema/insurance/createCessionResponse.json');
        const createCessionResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.post(`${sdkClient.host}/sdk/insurance/cessions`, createCessionRequest);
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);

            const validationResult = client.validateResponse(createCessionResponseSchema, response);
            expect(validationResult).to.be.true;

            // Store created cession ID for cleanup
            if (response.data && response.data.id) {
                global.testCreatedCessionId = response.data.id;
            }
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error creating cession: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });

    it('should delete cession', async function() {
        const cessionToDelete = global.testCreatedCessionId;
        if (!cessionToDelete) {
            this.skip(); // Skip if no created cession to delete
        }

        sdkClient = new ApiClient();
        client = new ApiHelper(sdkClient);

        const schemaPath = join(process.cwd(), 'test/schema/sdk/sdkEmptyBodyResponse.json');
        const emptyBodyResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.delete(`${sdkClient.host}/sdk/insurance/cessions/`, cessionToDelete);
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);

            const validationResult = client.validateResponse(emptyBodyResponseSchema, response);
            expect(validationResult).to.be.true;
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error deleting cession: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });
});
