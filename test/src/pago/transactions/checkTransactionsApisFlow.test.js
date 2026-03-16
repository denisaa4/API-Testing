import { readFileSync } from 'fs';
import { join } from 'path';
import ApiHelper from '../../utils/apiHelper.js';
import { expect } from 'chai';
import ApiClient from '../../utils/apiClient.js';
import AuthDataResolver from '../../utils/authDataResolver.js';
import Config from '../../../config.js';

let sdkClient;
let client;

describe('Check transactions rest api validation tests', function() {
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

    it('should create pago transaction', async function() {
        const testEntityId = Config.getTestEntityId();
        if (!testEntityId) {
            this.skip(); // Skip if no test entity ID configured
        }

        sdkClient = new ApiClient();
        client = new ApiHelper(sdkClient);

        const transactionRequestPath = join(process.cwd(), 'test/res/data/pago/pagoTransactionRequest.json');
        const transactionRequest = JSON.parse(readFileSync(transactionRequestPath, 'utf8'));
        const schemaPath = join(process.cwd(), 'test/schema/sdk/sdkCreatePagoTransactionResponse.json');
        const transactionResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.post(`${sdkClient.host}/sdk/payments/pago/transactions`, transactionRequest);
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);

            const validationResult = client.validateResponse(transactionResponseSchema, response);
            expect(validationResult).to.be.true;

            // Store transaction ID for subsequent tests
            if (response.data && response.data.transactionId) {
                global.testTransactionId = response.data.transactionId;
            }
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error creating pago transaction: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });

    it('should create generic transaction', async function() {
        const testEntityId = Config.getTestEntityId();
        if (!testEntityId) {
            this.skip(); // Skip if no test entity ID configured
        }

        sdkClient = new ApiClient();
        client = new ApiHelper(sdkClient);

        const transactionRequestPath = join(process.cwd(), 'test/res/data/pago/genericTransactionRequest.json');
        const transactionRequest = JSON.parse(readFileSync(transactionRequestPath, 'utf8'));
        const schemaPath = join(process.cwd(), 'test/schema/sdk/sdkCreateTransactionResponse.json');
        const transactionResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.post(`${sdkClient.host}/sdk/payments/transactions`, transactionRequest);
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);

            const validationResult = client.validateResponse(transactionResponseSchema, response);
            expect(validationResult).to.be.true;
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error creating generic transaction: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });

    it('should get transaction status', async function() {
        const testEntityId = Config.getTestEntityId();
        if (!testEntityId || !global.testTransactionId) {
            this.skip(); // Skip if no test data available
        }

        sdkClient = new ApiClient();
        client = new ApiHelper(sdkClient);

        const schemaPath = join(process.cwd(), 'test/schema/sdk/sdkGetTransactionStatusResponse.json');
        const transactionStatusResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.post(`${sdkClient.host}/sdk/payments/transactions/${testEntityId}/status`, {});
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);

            const validationResult = client.validateResponse(transactionStatusResponseSchema, response);
            expect(validationResult).to.be.true;
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error getting transaction status: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });

    it('should create upromania transaction', async function() {
        const testEntityId = Config.getTestEntityId();
        if (!testEntityId) {
            this.skip(); // Skip if no test entity ID configured
        }

        sdkClient = new ApiClient();
        client = new ApiHelper(sdkClient);

        const transactionRequestPath = join(process.cwd(), 'test/res/data/pago/upRomaniaTransactionRequest.json');
        const transactionRequest = JSON.parse(readFileSync(transactionRequestPath, 'utf8'));
        const schemaPath = join(process.cwd(), 'test/schema/sdk/sdkCreateUpRomaniaTransactionResponse.json');
        const transactionResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.post(`${sdkClient.host}/sdk/payments/upromania/transactions`, transactionRequest);
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);

            const validationResult = client.validateResponse(transactionResponseSchema, response);
            expect(validationResult).to.be.true;
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error creating upromania transaction: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });
});
