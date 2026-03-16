import { readFileSync } from 'fs';
import { join } from 'path';
import ApiHelper from '../../utils/apiHelper.js';
import { expect } from 'chai';
import ApiClient from '../../utils/apiClient.js';
import AuthDataResolver from '../../utils/authDataResolver.js';

let sdkClient;
let client;

describe('Check POS Account (pos_v1_1) rest api validation tests', function() {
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

    it('should get accounts for provider', async function() {
        const posUUID = process.env.POS_UUID;
        const providerUri = process.env.TEST_PROVIDER_URI || 'enel';
        if (!posUUID) {
            this.skip(); // Skip if no POS UUID configured
        }

        sdkClient = new ApiClient();
        client = new ApiHelper(sdkClient);

        const schemaPath = join(process.cwd(), 'test/schema/pos/mobileAccountListResponse.json');
        const mobileAccountListSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.get(`${sdkClient.host}/pos_v1_1/account/${providerUri}/${posUUID}/true`, {});
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);

            const validationResult = client.validateResponse(mobileAccountListSchema, response);
            expect(validationResult).to.be.true;

            // Store account ID for subsequent tests
            if (response.data && response.data.length > 0) {
                global.testPosAccountId = response.data[0].id;
                global.testPosAccountUri = response.data[0].uri;
            }
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error getting POS accounts: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });

    it('should get accounts pending validation', async function() {
        sdkClient = new ApiClient();
        client = new ApiHelper(sdkClient);

        const schemaPath = join(process.cwd(), 'test/schema/pos/mobileAccountListResponse.json');
        const mobileAccountListSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.get(`${sdkClient.host}/pos_v1_1/account/validate`, {});
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);

            const validationResult = client.validateResponse(mobileAccountListSchema, response);
            expect(validationResult).to.be.true;
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error getting accounts pending validation: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });

    it('should submit 2FA code for account', async function() {
        // This test requires an account pending 2FA
        const allow2faTest = process.env.ALLOW_POS_2FA_TEST === 'true';
        if (!allow2faTest) {
            this.skip(); // Skip unless explicitly enabled
        }

        sdkClient = new ApiClient();
        client = new ApiHelper(sdkClient);

        const twoFaRequestPath = join(process.cwd(), 'test/res/data/pos/submit2faRequest.json');
        const twoFaRequest = JSON.parse(readFileSync(twoFaRequestPath, 'utf8'));
        const schemaPath = join(process.cwd(), 'test/schema/pos/submit2faResponse.json');
        const submit2faSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.post(`${sdkClient.host}/pos_v1_1/account/2fa`, twoFaRequest);
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);

            const validationResult = client.validateResponse(submit2faSchema, response);
            expect(validationResult).to.be.true;
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error submitting 2FA code: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });

    it('should validate account credentials', async function() {
        // This test triggers account validation
        const allowValidateTest = process.env.ALLOW_POS_VALIDATE_TEST === 'true';
        if (!allowValidateTest) {
            this.skip(); // Skip unless explicitly enabled
        }

        sdkClient = new ApiClient();
        client = new ApiHelper(sdkClient);

        const validateRequestPath = join(process.cwd(), 'test/res/data/pos/validateAccountRequest.json');
        const validateRequest = JSON.parse(readFileSync(validateRequestPath, 'utf8'));
        const schemaPath = join(process.cwd(), 'test/schema/sdk/sdkEmptyBodyResponse.json');
        const emptyBodySchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.put(`${sdkClient.host}/pos_v1_1/account/validate`, validateRequest);
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);

            const validationResult = client.validateResponse(emptyBodySchema, response);
            expect(validationResult).to.be.true;
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error validating account: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });
});
