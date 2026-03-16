import { readFileSync } from 'fs';
import { join } from 'path';
import ApiHelper from '../../utils/apiHelper.js';
import { expect } from 'chai';
import ApiClient from '../../utils/apiClient.js';
import AuthDataResolver from '../../utils/authDataResolver.js';

let sdkClient;
let client;

describe('Check payment cards rest api validation tests', function() {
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

    it('should get payment cards list', async function() {
        sdkClient = new ApiClient();
        client = new ApiHelper(sdkClient);

        const schemaPath = join(process.cwd(), 'test/schema/payment/paymentCardsResponse.json');
        const cardsResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.get(`${sdkClient.host}/sdk/payment/cards`, {});
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);

            const validationResult = client.validateResponse(cardsResponseSchema, response);
            expect(validationResult).to.be.true;

            // Store card ID if available for subsequent tests
            if (response.data && response.data.length > 0) {
                global.testPaymentCardId = response.data[0].id;
            }
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error getting payment cards: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });

    it('should get new cards info', async function() {
        sdkClient = new ApiClient();
        client = new ApiHelper(sdkClient);

        const schemaPath = join(process.cwd(), 'test/schema/payment/paymentCardsNewResponse.json');
        const cardsNewResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.get(`${sdkClient.host}/sdk/payment/cards/new`, {});
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);

            const validationResult = client.validateResponse(cardsNewResponseSchema, response);
            expect(validationResult).to.be.true;
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error getting new cards info: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });

    it('should set default card', async function() {
        if (!global.testPaymentCardId) {
            this.skip(); // Skip if no card ID available
        }

        sdkClient = new ApiClient();
        client = new ApiHelper(sdkClient);

        const schemaPath = join(process.cwd(), 'test/schema/sdk/sdkEmptyBodyResponse.json');
        const emptyBodyResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.post(`${sdkClient.host}/sdk/payment/cards/set-default`, { cardId: global.testPaymentCardId });
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);

            const validationResult = client.validateResponse(emptyBodyResponseSchema, response);
            expect(validationResult).to.be.true;
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error setting default card: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });

    it('should update card alias', async function() {
        if (!global.testPaymentCardId) {
            this.skip(); // Skip if no card ID available
        }

        sdkClient = new ApiClient();
        client = new ApiHelper(sdkClient);

        const schemaPath = join(process.cwd(), 'test/schema/sdk/sdkEmptyBodyResponse.json');
        const emptyBodyResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.post(`${sdkClient.host}/sdk/payment/cards/alias`, {
                cardId: global.testPaymentCardId,
                alias: 'Test Card Alias'
            });
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);

            const validationResult = client.validateResponse(emptyBodyResponseSchema, response);
            expect(validationResult).to.be.true;
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error updating card alias: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });

    it('should remove default card', async function() {
        if (!global.testPaymentCardId) {
            this.skip(); // Skip if no card ID available
        }

        sdkClient = new ApiClient();
        client = new ApiHelper(sdkClient);

        const schemaPath = join(process.cwd(), 'test/schema/sdk/sdkEmptyBodyResponse.json');
        const emptyBodyResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.post(`${sdkClient.host}/sdk/payment/cards/remove-default`, { cardId: global.testPaymentCardId });
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);

            const validationResult = client.validateResponse(emptyBodyResponseSchema, response);
            expect(validationResult).to.be.true;
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error removing default card: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });

    it('should replace card', async function() {
        const oldCardId = global.testPaymentCardId;
        const newCardId = process.env.TEST_NEW_CARD_ID;
        if (!oldCardId || !newCardId) {
            this.skip(); // Skip if no card IDs available
        }

        sdkClient = new ApiClient();
        client = new ApiHelper(sdkClient);

        const schemaPath = join(process.cwd(), 'test/schema/sdk/sdkEmptyBodyResponse.json');
        const emptyBodyResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.post(`${sdkClient.host}/sdk/payment/cards/replace`, {
                oldCardId: oldCardId,
                newCardId: newCardId
            });
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);

            const validationResult = client.validateResponse(emptyBodyResponseSchema, response);
            expect(validationResult).to.be.true;
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error replacing card: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });

    it('should delete payment card', async function() {
        // Only run if explicitly configured to test card deletion
        const allowCardDelete = process.env.ALLOW_PAYMENT_CARD_DELETE === 'true';
        const cardToDelete = process.env.TEST_DELETE_CARD_ID;
        if (!allowCardDelete || !cardToDelete) {
            this.skip();
        }

        sdkClient = new ApiClient();
        client = new ApiHelper(sdkClient);

        const schemaPath = join(process.cwd(), 'test/schema/sdk/sdkEmptyBodyResponse.json');
        const emptyBodyResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.delete(`${sdkClient.host}/sdk/payment/cards/`, cardToDelete);
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);

            const validationResult = client.validateResponse(emptyBodyResponseSchema, response);
            expect(validationResult).to.be.true;
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error deleting payment card: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });
});
