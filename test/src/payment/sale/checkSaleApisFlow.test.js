import { readFileSync } from 'fs';
import { join } from 'path';
import ApiHelper from '../../utils/apiHelper.js';
import { expect } from 'chai';
import ApiClient from '../../utils/apiClient.js';
import AuthDataResolver from '../../utils/authDataResolver.js';
import Config from '../../../config.js';

let sdkClient;
let client;

describe('Check payment sale rest api validation tests', function() {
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

    it('should process sale pay', async function() {
        const testPaymentId = Config.getTestPaymentId();
        if (!testPaymentId) {
            this.skip(); // Skip if no test payment ID configured
        }

        sdkClient = new ApiClient();
        client = new ApiHelper(sdkClient);

        const payRequestPath = join(process.cwd(), 'test/res/data/payment/salePayRequest.json');
        const payRequest = JSON.parse(readFileSync(payRequestPath, 'utf8'));
        const schemaPath = join(process.cwd(), 'test/schema/payment/salePayResponse.json');
        const salePayResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.post(`${sdkClient.host}/sdk/payment/sale/pay`, payRequest);
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);

            const validationResult = client.validateResponse(salePayResponseSchema, response);
            expect(validationResult).to.be.true;

            // Store payment ID for subsequent tests
            if (response.data && response.data.paymentId) {
                global.testSalePaymentId = response.data.paymentId;
            }
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error processing sale pay: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });

    it('should process sale payment', async function() {
        const testPaymentId = Config.getTestPaymentId();
        if (!testPaymentId) {
            this.skip(); // Skip if no test payment ID configured
        }

        sdkClient = new ApiClient();
        client = new ApiHelper(sdkClient);

        const paymentRequestPath = join(process.cwd(), 'test/res/data/payment/salePaymentRequest.json');
        const paymentRequest = JSON.parse(readFileSync(paymentRequestPath, 'utf8'));
        const schemaPath = join(process.cwd(), 'test/schema/payment/salePaymentResponse.json');
        const salePaymentResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.post(`${sdkClient.host}/sdk/payment/sale/payment`, paymentRequest);
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);

            const validationResult = client.validateResponse(salePaymentResponseSchema, response);
            expect(validationResult).to.be.true;
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error processing sale payment: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });

    it('should process money transfer', async function() {
        const testPaymentId = Config.getTestPaymentId();
        if (!testPaymentId) {
            this.skip(); // Skip if no test payment ID configured
        }

        sdkClient = new ApiClient();
        client = new ApiHelper(sdkClient);

        const transferRequestPath = join(process.cwd(), 'test/res/data/payment/moneyTransferRequest.json');
        const transferRequest = JSON.parse(readFileSync(transferRequestPath, 'utf8'));
        const schemaPath = join(process.cwd(), 'test/schema/payment/moneyTransferResponse.json');
        const moneyTransferResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.post(`${sdkClient.host}/sdk/payment/sale/money-transfer`, transferRequest);
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);

            const validationResult = client.validateResponse(moneyTransferResponseSchema, response);
            expect(validationResult).to.be.true;
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error processing money transfer: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });

    it('should process bulk pay', async function() {
        const testPaymentId = Config.getTestPaymentId();
        if (!testPaymentId) {
            this.skip(); // Skip if no test payment ID configured
        }

        sdkClient = new ApiClient();
        client = new ApiHelper(sdkClient);

        const bulkPayRequestPath = join(process.cwd(), 'test/res/data/payment/bulkPayRequest.json');
        const bulkPayRequest = JSON.parse(readFileSync(bulkPayRequestPath, 'utf8'));
        const schemaPath = join(process.cwd(), 'test/schema/payment/bulkPayResponse.json');
        const bulkPayResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.post(`${sdkClient.host}/sdk/payment/sale/bulk-pay`, bulkPayRequest);
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);

            const validationResult = client.validateResponse(bulkPayResponseSchema, response);
            expect(validationResult).to.be.true;
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error processing bulk pay: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });

    it('should validate payment limit', async function() {
        sdkClient = new ApiClient();
        client = new ApiHelper(sdkClient);

        const limitValidationRequestPath = join(process.cwd(), 'test/res/data/payment/limitValidationRequest.json');
        const limitValidationRequest = JSON.parse(readFileSync(limitValidationRequestPath, 'utf8'));
        const schemaPath = join(process.cwd(), 'test/schema/payment/limitValidationResponse.json');
        const limitValidationResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.post(`${sdkClient.host}/sdk/payment/limit/validation`, limitValidationRequest);
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);

            const validationResult = client.validateResponse(limitValidationResponseSchema, response);
            expect(validationResult).to.be.true;
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error validating payment limit: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });
});
