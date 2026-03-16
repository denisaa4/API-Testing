import { readFileSync } from 'fs';
import { join } from 'path';
import ApiHelper from '../utils/apiHelper.js';
import { expect } from 'chai';
import ApiClient from '../utils/apiClient.js';
import AuthDataResolver from '../utils/authDataResolver.js';

let sdkClient;
let client;

describe('Check vignette rest api validation tests', function() {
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

    it('should get vignette list', async function() {
        sdkClient = new ApiClient();
        client = new ApiHelper(sdkClient);

        const schemaPath = join(process.cwd(), 'test/schema/vignette/vignetteListResponse.json');
        const vignetteListResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.get(`${sdkClient.host}/sdk/vignette`, {});
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);

            const validationResult = client.validateResponse(vignetteListResponseSchema, response);
            expect(validationResult).to.be.true;

            // Store vignette ID if available
            if (response.data && response.data.length > 0) {
                global.testVignetteId = response.data[0].id;
            }
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error getting vignette list: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });

    it('should get all vignette data', async function() {
        sdkClient = new ApiClient();
        client = new ApiHelper(sdkClient);

        const schemaPath = join(process.cwd(), 'test/schema/vignette/vignetteAllDataResponse.json');
        const vignetteAllDataResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.get(`${sdkClient.host}/sdk/vignette/all`, {});
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);

            const validationResult = client.validateResponse(vignetteAllDataResponseSchema, response);
            expect(validationResult).to.be.true;
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error getting all vignette data: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });

    it('should create vignette', async function() {
        sdkClient = new ApiClient();
        client = new ApiHelper(sdkClient);

        const createVignetteRequestPath = join(process.cwd(), 'test/res/data/vignette/createVignetteRequest.json');
        const createVignetteRequest = JSON.parse(readFileSync(createVignetteRequestPath, 'utf8'));
        const schemaPath = join(process.cwd(), 'test/schema/vignette/createVignetteResponse.json');
        const createVignetteResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.post(`${sdkClient.host}/sdk/vignette`, createVignetteRequest);
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);

            const validationResult = client.validateResponse(createVignetteResponseSchema, response);
            expect(validationResult).to.be.true;

            // Store created vignette ID for cleanup
            if (response.data && response.data.id) {
                global.testCreatedVignetteId = response.data.id;
            }
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error creating vignette: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });

    it('should update vignette', async function() {
        const vignetteId = global.testCreatedVignetteId || global.testVignetteId;
        if (!vignetteId) {
            this.skip(); // Skip if no vignette ID available
        }

        sdkClient = new ApiClient();
        client = new ApiHelper(sdkClient);

        const updateVignetteRequestPath = join(process.cwd(), 'test/res/data/vignette/updateVignetteRequest.json');
        const updateVignetteRequest = JSON.parse(readFileSync(updateVignetteRequestPath, 'utf8'));
        const schemaPath = join(process.cwd(), 'test/schema/vignette/updateVignetteResponse.json');
        const updateVignetteResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.put(`${sdkClient.host}/sdk/vignette/${vignetteId}`, updateVignetteRequest);
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);

            const validationResult = client.validateResponse(updateVignetteResponseSchema, response);
            expect(validationResult).to.be.true;
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error updating vignette: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });

    it('should delete vignette', async function() {
        const vignetteToDelete = global.testCreatedVignetteId;
        if (!vignetteToDelete) {
            this.skip(); // Skip if no created vignette to delete
        }

        sdkClient = new ApiClient();
        client = new ApiHelper(sdkClient);

        const schemaPath = join(process.cwd(), 'test/schema/sdk/sdkEmptyBodyResponse.json');
        const emptyBodyResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.delete(`${sdkClient.host}/sdk/vignette/`, vignetteToDelete);
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);

            const validationResult = client.validateResponse(emptyBodyResponseSchema, response);
            expect(validationResult).to.be.true;
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error deleting vignette: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });
});
