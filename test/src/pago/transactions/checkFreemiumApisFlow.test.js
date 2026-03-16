import { readFileSync } from 'fs';
import { join } from 'path';
import ApiHelper from '../../utils/apiHelper.js';
import { expect } from 'chai';
import ApiClient from '../../utils/apiClient.js';
import AuthDataResolver from '../../utils/authDataResolver.js';

let sdkClient;
let client;

describe('Check freemium rest api validation tests', function() {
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

    it('should create freemium payment', async function() {
        const testFreemiumId = process.env.TEST_FREEMIUM_ID;
        if (!testFreemiumId) {
            this.skip(); // Skip if no test freemium ID configured
        }

        sdkClient = new ApiClient();
        client = new ApiHelper(sdkClient);

        const schemaPath = join(process.cwd(), 'test/schema/sdk/sdkCreateFreemiumPaymentResponse.json');
        const freemiumPaymentResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            // auto=true for automatic payment
            const response = await client.post(`${sdkClient.host}/sdk/payments/freemium/${testFreemiumId}/true`, {});
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);

            const validationResult = client.validateResponse(freemiumPaymentResponseSchema, response);
            expect(validationResult).to.be.true;

            // Store freemium transaction ID
            if (response.data && response.data.transactionId) {
                global.testFreemiumTransactionId = response.data.transactionId;
            }
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error creating freemium payment: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });

    it('should get freemium transaction details', async function() {
        const testFreemiumTransactionId = global.testFreemiumTransactionId || process.env.TEST_FREEMIUM_TRANSACTION_ID;
        if (!testFreemiumTransactionId) {
            this.skip(); // Skip if no test freemium transaction ID available
        }

        sdkClient = new ApiClient();
        client = new ApiHelper(sdkClient);

        const schemaPath = join(process.cwd(), 'test/schema/sdk/sdkGetFreemiumTransactionResponse.json');
        const freemiumTransactionResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.get(`${sdkClient.host}/sdk/payments/freemium/transaction/${testFreemiumTransactionId}`, {});
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);

            const validationResult = client.validateResponse(freemiumTransactionResponseSchema, response);
            expect(validationResult).to.be.true;
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error getting freemium transaction: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });
});
