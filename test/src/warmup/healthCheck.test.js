import { readFileSync } from 'fs';
import { join } from 'path';
import ApiHelper from '../utils/apiHelper.js';
import { expect } from 'chai';
import ApiClient from '../utils/apiClient.js';
import AuthDataResolver from '../utils/authDataResolver.js';
import Config from '../../config.js';

let sdkClient;
let client;

describe('Warmup Health Check Tests', function() {
    it('should validate authentication flow', async function() {
        try {
            sdkClient = new ApiClient(true);
            client = new ApiHelper(sdkClient);

            const authTokenRequest = AuthDataResolver.getAuthRequest('bills');
            const schemaPath = join(process.cwd(), 'test/schema/sdk/sdkAuthResponse.json');
            const authResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

            const response = await client.post(`${sdkClient.host}/api/auth/token`, authTokenRequest);
            expect(response).to.have.property('accessToken');
            
            const validationResult = client.validateResponse(authResponseSchema, response);
            expect(validationResult).to.be.true;
            
            global.accessToken = response.accessToken;
            
            console.log('✅ Authentication flow validated');
            console.log('✅ Access token obtained and stored globally');

        } catch (error) {
            expect(
                error.isAxiosError,
                `Authentication validation failed: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });

    it('should connect electrica account', async function() {
        sdkClient = new ApiClient();
        client = new ApiHelper(sdkClient);

        const electricaProviderAccountRequestPath = join(process.cwd(), 'test/res/data/bills/electricaProviderAccountRequest.json');
        const electricaProviderAccountRequest = JSON.parse(readFileSync(electricaProviderAccountRequestPath, 'utf8'));
        const schemaPath = join(process.cwd(), 'test/schema/sdk/sdkEnrollmentAccountResponse.json');
        const enrollmentResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.post(`${sdkClient.host}/sdk/bills/accounts/electrica.crawler`, electricaProviderAccountRequest);

            const validationResult = client.validateResponse(enrollmentResponseSchema, response);
            expect(validationResult).to.be.true;
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);
            expect(response.data).to.exist;
            expect(response.data).to.not.be.null;
            expect(response.data.locations).to.be.an('array');
            expect(response.data.locations.length).to.be.greaterThan(0);
            global.electricaId = response.data.id
            global.locationId = response.data.locations[0].id;

        } catch (error) {
            expect(
                error.isAxiosError,
                `Error connecting to electrica crawler: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });

    it('should check account status of newly enrollment', async function() {
        sdkClient = new ApiClient();
        client = new ApiHelper(sdkClient);

        const schemaPath = join(process.cwd(), 'test/schema/sdk/sdkAccountStatusResponse.json');
        const accountStatusSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.get(`${sdkClient.host}/sdk/bills/accounts/` + global.electricaId, { });
            
            const validationResult = client.validateResponse(accountStatusSchema, response);
            expect(validationResult).to.be.true;

        } catch (error) {
            expect(
                error.isAxiosError,
                `Error checking account status of newly enrollment: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });

    it('should get bills from history', async function() {
        sdkClient = new ApiClient();
        client = new ApiHelper(sdkClient);

        const schemaPath = join(process.cwd(), 'test/schema/sdk/sdkGetBillsHistory.json');
        const sdkBillsHistorySchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.get(`${sdkClient.host}/sdk/bills/history`, {} );
            
            const validationResult = client.validateResponse(sdkBillsHistorySchema, response);
            expect(validationResult).to.be.true;
            expect(response).to.have.property('error', false);

        } catch (error) {
            expect(
                error.isAxiosError,
                `Error getting bills from history: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });
});
