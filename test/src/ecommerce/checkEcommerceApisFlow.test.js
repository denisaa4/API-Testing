import { readFileSync } from 'fs';
import { join } from 'path';
import ApiHelper from '../utils/apiHelper.js';
import { expect } from 'chai';
import ApiClient from '../utils/apiClient.js';
import AuthDataResolver from '../utils/authDataResolver.js';

let sdkClient;
let client;

describe('Check ecommerce rest api validation tests', function() {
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

    it('should get order details by UUID', async function() {
        const orderUuid = process.env.TEST_ORDER_UUID;
        if (!orderUuid) {
            this.skip(); // Skip if no order UUID configured
        }

        sdkClient = new ApiClient();
        client = new ApiHelper(sdkClient);

        const schemaPath = join(process.cwd(), 'test/schema/ecommerce/orderDetailsResponse.json');
        const orderDetailsResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.get(`${sdkClient.host}/sdk/ecommerce/order-details/${orderUuid}`, {});
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);

            const validationResult = client.validateResponse(orderDetailsResponseSchema, response);
            expect(validationResult).to.be.true;

            // Store order ID for status test
            if (response.data && response.data.id) {
                global.testOrderId = response.data.id;
            }
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error getting order details: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });

    it('should get order status by ID', async function() {
        const orderId = global.testOrderId || process.env.TEST_ORDER_ID;
        if (!orderId) {
            this.skip(); // Skip if no order ID available
        }

        sdkClient = new ApiClient();
        client = new ApiHelper(sdkClient);

        const schemaPath = join(process.cwd(), 'test/schema/ecommerce/orderStatusResponse.json');
        const orderStatusResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.get(`${sdkClient.host}/sdk/ecommerce/status/${orderId}`, {});
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);

            const validationResult = client.validateResponse(orderStatusResponseSchema, response);
            expect(validationResult).to.be.true;
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error getting order status: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });
});
