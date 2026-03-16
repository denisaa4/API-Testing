import { readFileSync } from 'fs';
import { join } from 'path';
import ApiHelper from '../../utils/apiHelper.js';
import { expect } from 'chai';
import ApiClient from '../../utils/apiClient.js';
import AuthDataResolver from '../../utils/authDataResolver.js';
import Config from '../../../config.js';

describe('Check payments rest api validation tests', function() {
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

    it('should check user limits', async function() {
        // Skip: Requires valid invoice entity ID - test data uses placeholder values
        this.skip();

        const checkLimitsRequestPath = join(process.cwd(), 'test/res/data/bills/checkLimitsRequest.json');
        const checkLimitsRequest = JSON.parse(readFileSync(checkLimitsRequestPath, 'utf8'));
        const schemaPath = join(process.cwd(), 'test/schema/sdk/sdkCheckLimitsResponse.json');
        const checkLimitsResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.post('/sdk/payments/limits', checkLimitsRequest);
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);

            const validationResult = client.validateResponse(checkLimitsResponseSchema, response);
            expect(validationResult).to.be.true;
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error checking user limits: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });

    it('should get payment status', async function() {
        const testEntity = Config.getTestEntityId();
        if (!testEntity) {
            this.skip(); // Skip test if no test entity ID configured
        }

        const schemaPath = join(process.cwd(), 'test/schema/sdk/sdkPaymentStatusResponse.json');
        const paymentStatusResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.get(`/sdk/bills/payments/bills/${testEntity}/status`, {});
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);

            const validationResult = client.validateResponse(paymentStatusResponseSchema, response);
            expect(validationResult).to.be.true;
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error getting payment status: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });

    it('should get bank accounts', async function() {
        const schemaPath = join(process.cwd(), 'test/schema/sdk/sdkGetBankAccountsResponse.json');
        const bankAccountsResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.get('/sdk/payments/accounts', {});
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);

            const validationResult = client.validateResponse(bankAccountsResponseSchema, response);
            expect(validationResult).to.be.true;
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error getting bank accounts: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });

    it('should start BCR transaction', async function() {
        // Skip: Requires valid invoice entity ID - test data uses placeholder values
        this.skip();

        const startBcrTransactionRequestPath = join(process.cwd(), 'test/res/data/bills/startBcrTransactionRequest.json');
        const startBcrTransactionRequest = JSON.parse(readFileSync(startBcrTransactionRequestPath, 'utf8'));
        const schemaPath = join(process.cwd(), 'test/schema/sdk/sdkStartBcrTransactionResponse.json');
        const startBcrTransactionResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.post('/sdk/bills/v2/payments/transactions?action=create', startBcrTransactionRequest);
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);

            const validationResult = client.validateResponse(startBcrTransactionResponseSchema, response);
            expect(validationResult).to.be.true;

            if (response.data && response.data.transactionId) {
                global.testTransactionId = response.data.transactionId;
            }
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error starting BCR transaction: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });

    it('should get BCR transaction status', async function() {
        // Skip: Requires valid entity ID from prior BCR transaction
        this.skip();

        const schemaPath = join(process.cwd(), 'test/schema/sdk/sdkBcrTransactionStatusResponse.json');
        const bcrTransactionStatusResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const testEntityId = global.testTransactionId || Config.getTestEntityId();
            const response = await client.get(`/sdk/bills/payments/bills/${testEntityId}/status`, {});
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);

            const validationResult = client.validateResponse(bcrTransactionStatusResponseSchema, response);
            expect(validationResult).to.be.true;
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error getting BCR transaction status: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });

    it('should start Salt payment transaction', async function() {
        // Skip: Requires valid invoice ID - test data uses placeholder values
        this.skip();

        const startSaltTransactionRequestPath = join(process.cwd(), 'test/res/data/bills/startSaltTransactionRequest.json');
        const startSaltTransactionRequest = JSON.parse(readFileSync(startSaltTransactionRequestPath, 'utf8'));
        const schemaPath = join(process.cwd(), 'test/schema/sdk/sdkStartSaltTransactionResponse.json');
        const startSaltTransactionResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.post('/sdk/payments/salt/transactions', startSaltTransactionRequest);
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);

            const validationResult = client.validateResponse(startSaltTransactionResponseSchema, response);
            expect(validationResult).to.be.true;
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error starting Salt payment transaction: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });

    it('should get Salt entity status', async function() {
        // Skip: Requires valid entity ID from prior Salt transaction
        this.skip();

        const saltEntityStatusRequestPath = join(process.cwd(), 'test/res/data/bills/saltEntityStatusRequest.json');
        const saltEntityStatusRequest = JSON.parse(readFileSync(saltEntityStatusRequestPath, 'utf8'));
        const schemaPath = join(process.cwd(), 'test/schema/sdk/sdkSaltEntityStatusResponse.json');
        const saltEntityStatusResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.post('/sdk/payments/salt/transactions/invoice/status', saltEntityStatusRequest);
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);

            const validationResult = client.validateResponse(saltEntityStatusResponseSchema, response);
            expect(validationResult).to.be.true;
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error getting Salt entity status: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });

    it('should get cards', async function() {
        const schemaPath = join(process.cwd(), 'test/schema/sdk/sdkGetCardsResponse.json');
        const getCardsResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.get('/sdk/payments/pago/cards', {});
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);

            const validationResult = client.validateResponse(getCardsResponseSchema, response);
            expect(validationResult).to.be.true;
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error getting cards: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });
});
