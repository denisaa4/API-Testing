import { readFileSync } from 'fs';
import { join } from 'path';
import ApiHelper from '../utils/apiHelper.js';
import { expect } from 'chai';
import ApiClient from '../utils/apiClient.js';
import AuthDataResolver from '../utils/authDataResolver.js';
import Config from '../../config.js';

let sdkClient;
let client;
const isSdk = Config.getAuthType() === 'sdk';

describe('Check freemium subscription rest api flow tests', function() {

    it('should login and get token', async function() {
        sdkClient = new ApiClient(true);
        client = new ApiHelper(sdkClient);
        const authTokenRequest = AuthDataResolver.getAuthRequest('freemium');

        if (isSdk) {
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
                    `Error during SDK authentication: ${JSON.stringify(error.response?.data)} | ${error.message}`
                ).to.be.false;
            }
        } else {
            try {
                const response = await client.post(`${sdkClient.host}/authentication/uaa/oauth/token`, authTokenRequest, true);
                expect(response).to.have.property('access_token');
                global.accessToken = response.access_token;
            } catch (error) {
                expect(
                    error.isAxiosError,
                    `Error during Pago App authentication: ${JSON.stringify(error.response?.data)} | ${error.message}`
                ).to.be.false;
            }
        }
    });

    it('should get subscription types', async function() {
        sdkClient = new ApiClient();
        client = new ApiHelper(sdkClient);

        const schemaPath = join(process.cwd(), 'test/schema/sdk/sdkGetSubscriptionsResponse.json');
        const subscriptionsResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.get('/sdk/subscriptions', {});
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);
            expect(response).to.have.property('data').that.is.an('array').and.is.not.empty;

            const validationResult = client.validateResponse(subscriptionsResponseSchema, response);
            expect(validationResult).to.be.true;

            // Store first non-free subscription for later use in create flow
            const paidSubscription = response.data.find(s => !s.free && s.subscriptionState === 'BUY');
            if (paidSubscription) {
                global.freemiumSubscriptionId = paidSubscription.subscriptionId;
            }
            // Store all subscriptions for reference
            global.freemiumSubscriptions = response.data;
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error getting subscription types: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });

    it('should get subscription campaigns', async function() {
        sdkClient = new ApiClient();
        client = new ApiHelper(sdkClient);

        const schemaPath = join(process.cwd(), 'test/schema/sdk/sdkGetCampaignsResponse.json');
        const campaignsResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.get('/sdk/subscriptions/user/campaign', {});
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);
            expect(response).to.have.property('data').that.is.an('array');

            const validationResult = client.validateResponse(campaignsResponseSchema, response);
            expect(validationResult).to.be.true;

            // Store first active campaign for later use
            if (response.data && response.data.length > 0) {
                const activeCampaign = response.data.find(c => c.active);
                if (activeCampaign) {
                    global.freemiumCampaignId = activeCampaign.campaignId;
                }
            }
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error getting subscription campaigns: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });

    it('should create user subscription', async function() {
        sdkClient = new ApiClient();
        client = new ApiHelper(sdkClient);

        const createSubscriptionRequestPath = join(process.cwd(), 'test/res/data/bills/createSubscriptionRequest.json');
        const createSubscriptionRequest = JSON.parse(readFileSync(createSubscriptionRequestPath, 'utf8'));
        const schemaPath = join(process.cwd(), 'test/schema/sdk/sdkCreateSubscriptionResponse.json');
        const createSubscriptionResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        // Use dynamically fetched subscriptionId if available
        if (global.freemiumSubscriptionId) {
            createSubscriptionRequest.subscriptionId = global.freemiumSubscriptionId;
        }

        try {
            const response = await client.post('/sdk/subscriptions/user/subscription', createSubscriptionRequest);
            console.log(`    [DEBUG] Create subscription response:`, JSON.stringify(response));
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);

            const validationResult = client.validateResponse(createSubscriptionResponseSchema, response);
            expect(validationResult).to.be.true;

            // Store subscription ID for subsequent tests
            if (response.data && response.data.userSubscriptionId) {
                global.freemiumUserSubscriptionId = response.data.userSubscriptionId;
                console.log(`    [DEBUG] Stored freemiumUserSubscriptionId: ${global.freemiumUserSubscriptionId}`);
            }
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error creating user subscription: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });

    it('should get user current subscription', async function() {
        sdkClient = new ApiClient();
        client = new ApiHelper(sdkClient);

        const schemaPath = join(process.cwd(), 'test/schema/sdk/sdkGetUserSubscriptionResponse.json');
        const userSubscriptionResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.get('/sdk/subscriptions/user/subscription', {});
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);

            const validationResult = client.validateResponse(userSubscriptionResponseSchema, response);
            expect(validationResult).to.be.true;

            // Store subscription ID if not already stored from create step
            if (!global.freemiumUserSubscriptionId && response.data && response.data.userSubscriptionId) {
                global.freemiumUserSubscriptionId = response.data.userSubscriptionId;
            }
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error getting user current subscription: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });

    it('should get user subscription by status', async function() {
        sdkClient = new ApiClient();
        client = new ApiHelper(sdkClient);

        const schemaPath = join(process.cwd(), 'test/schema/sdk/sdkGetUserSubscriptionResponse.json');
        const userSubscriptionResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.get('/sdk/subscriptions/user/subscription?status=PAYMENT_PENDING', {});
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);

            const validationResult = client.validateResponse(userSubscriptionResponseSchema, response);
            expect(validationResult).to.be.true;
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error getting user subscription by status: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });

    it('should get entity status after payment', async function() {
        const userSubscriptionId = global.freemiumUserSubscriptionId;
        if (!userSubscriptionId) {
            this.skip();
        }

        sdkClient = new ApiClient();
        client = new ApiHelper(sdkClient);

        const schemaPath = join(process.cwd(), 'test/schema/sdk/sdkGetUserSubscriptionStatusResponse.json');
        const subscriptionStatusResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            console.log(`    [DEBUG] Entity status request for userSubscriptionId: ${userSubscriptionId}`);
            const response = await client.get(`/sdk/subscriptions/user/subscription/${userSubscriptionId}`, {});
            console.log(`    [DEBUG] Entity status response:`, JSON.stringify(response));
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);

            const validationResult = client.validateResponse(subscriptionStatusResponseSchema, response);
            expect(validationResult).to.be.true;
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error getting entity status: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });

    it('should get campaign usage', async function() {
        const campaignId = global.freemiumCampaignId;
        if (!campaignId) {
            this.skip();
        }

        sdkClient = new ApiClient();
        client = new ApiHelper(sdkClient);

        const schemaPath = join(process.cwd(), 'test/schema/sdk/sdkGetCampaignUsageResponse.json');
        const campaignUsageResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.get(`/sdk/subscriptions/user/campaign/${campaignId}`, {});
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);

            const validationResult = client.validateResponse(campaignUsageResponseSchema, response);
            expect(validationResult).to.be.true;
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error getting campaign usage: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });

    it('should cancel user subscription', async function() {
        sdkClient = new ApiClient();
        client = new ApiHelper(sdkClient);

        const schemaPath = join(process.cwd(), 'test/schema/sdk/sdkCancelSubscriptionResponse.json');
        const cancelSubscriptionResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.delete('/sdk/subscriptions/user/subscription');
            console.log(`    [DEBUG] Cancel subscription response:`, JSON.stringify(response));
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);

            const validationResult = client.validateResponse(cancelSubscriptionResponseSchema, response);
            expect(validationResult).to.be.true;
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error canceling subscription: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });
});
