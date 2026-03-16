import { readFileSync } from 'fs';
import { join } from 'path';
import ApiHelper from '../../utils/apiHelper.js';
import { expect } from 'chai';
import ApiClient from '../../utils/apiClient.js';
import AuthDataResolver from '../../utils/authDataResolver.js';

describe('Check providers rest api validation tests', function() {
    let client;

    before(async function() {
        // Perform authentication
        const authApiClient = new ApiClient(true);
        const authClient = new ApiHelper(authApiClient);
        const authTokenRequest = AuthDataResolver.getAuthRequest('bills');
        const authResponse = await authClient.post(`${authApiClient.host}/api/auth/token`, authTokenRequest);
        global.accessToken = authResponse.accessToken;

        // Initialize client for tests
        const apiClient = new ApiClient();
        client = new ApiHelper(apiClient);
    });

    it('should get the provider list', async function() {
        const schemaPath = join(process.cwd(), 'test/schema/sdk/sdkGetProvidersListResponse.json');
        const providerListResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.get('/sdk/bills/providers', { });
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);

            const validationResult = client.validateResponse(providerListResponseSchema, response);
            expect(validationResult).to.be.true;
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error fetching provider list: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });
    it('should get the provider top scanned list', async function() {
        const schemaPath = join(process.cwd(), 'test/schema/sdk/sdkGetProviderListTopScannedResponse.json');
        const providerListTopScannedResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.get('/sdk/bills/providers/top-scanned?count=10', { });
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);
            const validationResult = client.validateResponse(providerListTopScannedResponseSchema, response);
            expect(validationResult).to.be.true;

        } catch (error) {
            expect(
                error.isAxiosError,
                `Error get the provider top scanned list: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });
    it('should get the list of provider types', async function() {
        const schemaPath = join(process.cwd(), 'test/schema/sdk/sdkGetProviderListTypesResponse.json');
        const providerListTypesResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.get('/sdk/bills/providers/types', { });
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);
            const validationResult = client.validateResponse(providerListTypesResponseSchema, response);
            expect(validationResult).to.be.true;

        } catch (error) {
            expect(
                error.isAxiosError,
                `Error get the list of provider types: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });
    it('should get the list of top crawled providers', async function() {
        const schemaPath = join(process.cwd(), 'test/schema/sdk/sdkGetProviderListTopCrawledResponse.json');
        const providerListTopCrawledResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.get('/sdk/bills/providers/top-crawled?count=10', { });
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);
            const validationResult = client.validateResponse(providerListTopCrawledResponseSchema, response);
            expect(validationResult).to.be.true;

        } catch (error) {
            expect(
                error.isAxiosError,
                `Error get the list of top crawled providers: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });
    it('should get the list of static data (location icons)', async function() {
        const schemaPath = join(process.cwd(), 'test/schema/sdk/sdkGetBillsStaticData.json');
        const billsStaticDataSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.get('/sdk/bills/static', { });
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);
            const validationResult = client.validateResponse(billsStaticDataSchema, response);
            expect(validationResult).to.be.true;

        } catch (error) {
            expect(
                error.isAxiosError,
                `Error get the list of static data (location icons): ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });
});
