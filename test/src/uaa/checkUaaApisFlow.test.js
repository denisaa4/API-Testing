import { readFileSync } from 'fs';
import { join } from 'path';
import ApiHelper from '../utils/apiHelper.js';
import { expect } from 'chai';
import ApiClient from '../utils/apiClient.js';
import AuthDataResolver from '../utils/authDataResolver.js';

let sdkClient;
let client;

describe('Check UAA (User Account & Authentication) rest api validation tests', function() {
    it('should login and get token', async function() {
        sdkClient = new ApiClient(true);
        client = new ApiHelper(sdkClient);

        const authPagoAppRequest = AuthDataResolver.getAuthRequest('pago');

        try {
            const response = await client.post(`${sdkClient.host}/authentication/uaa/oauth/token`, authPagoAppRequest, true);
            expect(response).to.have.property('access_token');
            global.accessToken = response.access_token;
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error during authentication: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });

    it('should get user profile', async function() {
        sdkClient = new ApiClient();
        client = new ApiHelper(sdkClient);

        const schemaPath = join(process.cwd(), 'test/schema/uaa/userProfileResponse.json');
        const userProfileResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.get(`${sdkClient.host}/uaa/profile`, {});
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);

            const validationResult = client.validateResponse(userProfileResponseSchema, response);
            expect(validationResult).to.be.true;
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error getting user profile: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });

    it('should update user profile', async function() {
        sdkClient = new ApiClient();
        client = new ApiHelper(sdkClient);

        const updateProfileRequestPath = join(process.cwd(), 'test/res/data/uaa/updateProfileRequest.json');
        const updateProfileRequest = JSON.parse(readFileSync(updateProfileRequestPath, 'utf8'));
        const schemaPath = join(process.cwd(), 'test/schema/uaa/updateProfileResponse.json');
        const updateProfileResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.put(`${sdkClient.host}/uaa/profile`, updateProfileRequest);
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);

            const validationResult = client.validateResponse(updateProfileResponseSchema, response);
            expect(validationResult).to.be.true;
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error updating user profile: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });

    it('should register new user', async function() {
        // This test creates a new user - use a unique email to avoid conflicts
        const allowRegistration = process.env.ALLOW_USER_REGISTRATION === 'true';
        if (!allowRegistration) {
            this.skip(); // Skip registration test unless explicitly enabled
        }

        sdkClient = new ApiClient(true); // Use basic auth for registration
        client = new ApiHelper(sdkClient);

        const registerRequestPath = join(process.cwd(), 'test/res/data/uaa/registerRequest.json');
        let registerRequest = JSON.parse(readFileSync(registerRequestPath, 'utf8'));
        // Generate unique email for test
        registerRequest.email = `test_${Date.now()}@example.com`;

        const schemaPath = join(process.cwd(), 'test/schema/uaa/registerResponse.json');
        const registerResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.post(`${sdkClient.host}/uaa/v1/users`, registerRequest);
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);

            const validationResult = client.validateResponse(registerResponseSchema, response);
            expect(validationResult).to.be.true;
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error registering user: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });
});
