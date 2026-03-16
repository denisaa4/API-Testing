import { readFileSync } from 'fs';
import { join } from 'path';
import ApiHelper from '../../utils/apiHelper.js';
import { expect } from 'chai';
import ApiClient from '../../utils/apiClient.js';
import AuthDataResolver from '../../utils/authDataResolver.js';

let sdkClient;
let client;

describe('Check POS Enrolment (pos_v1_1) rest api validation tests', function() {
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

    it('should check valid device', async function() {
        const phoneId = process.env.TEST_PHONE_ID;
        const mac = process.env.TEST_MAC_ADDRESS;
        if (!phoneId || !mac) {
            this.skip(); // Skip if device info not configured
        }

        sdkClient = new ApiClient();
        client = new ApiHelper(sdkClient);

        const schemaPath = join(process.cwd(), 'test/schema/pos/validDeviceResponse.json');
        const validDeviceSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.get(`${sdkClient.host}/pos_v1_1/valid-device/${phoneId}/${mac}`, {});
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);

            const validationResult = client.validateResponse(validDeviceSchema, response);
            expect(validationResult).to.be.true;
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error checking valid device: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });

    it('should get referral code', async function() {
        const posUUID = process.env.POS_UUID;
        if (!posUUID) {
            this.skip(); // Skip if no POS UUID configured
        }

        sdkClient = new ApiClient();
        client = new ApiHelper(sdkClient);

        const schemaPath = join(process.cwd(), 'test/schema/pos/referralCodeResponse.json');
        const referralCodeSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.post(`${sdkClient.host}/pos_v1_1/referral-code/${posUUID}`, {});
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);

            const validationResult = client.validateResponse(referralCodeSchema, response);
            expect(validationResult).to.be.true;

            // Store referral code for subsequent tests
            if (response.data && response.data.code) {
                global.testReferralCode = response.data.code;
            }
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error getting referral code: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });

    it('should submit referrer code', async function() {
        const posUUID = process.env.POS_UUID;
        const referrerCode = process.env.TEST_REFERRER_CODE;
        if (!posUUID || !referrerCode) {
            this.skip(); // Skip if not configured
        }

        sdkClient = new ApiClient();
        client = new ApiHelper(sdkClient);

        const referrerRequest = { code: referrerCode };
        const schemaPath = join(process.cwd(), 'test/schema/sdk/sdkEmptyBodyResponse.json');
        const emptyBodySchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.put(`${sdkClient.host}/pos_v1_1/referrer-code/${posUUID}`, referrerRequest);
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);

            const validationResult = client.validateResponse(emptyBodySchema, response);
            expect(validationResult).to.be.true;
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error submitting referrer code: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });
});
