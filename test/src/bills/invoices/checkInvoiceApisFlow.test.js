import { readFileSync } from 'fs';
import { join } from 'path';
import ApiHelper from '../../utils/apiHelper.js';
import { expect } from 'chai';
import ApiClient from '../../utils/apiClient.js';
import AuthDataResolver from '../../utils/authDataResolver.js';
import Config from '../../../config.js';

describe('Check invoice rest api validation tests', function() {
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

    it('should get invoice PDF', async function() {
        // This test is now covered in checkAccountApisFlow.test.js where we have access to
        // the connected account's invoices before the account is deleted.
        // Skip here to avoid duplicate test or use config-based invoice ID
        const testInvoiceId = Config.getTestInvoiceId();
        if (!testInvoiceId) {
            this.skip(); // Skip - invoice PDF test is run in account flow
        }

        const schemaPath = join(process.cwd(), 'test/schema/sdk/sdkGetInvoicePdfResponse.json');
        const invoicePdfResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.get(`/sdk/bills/invoices/${testInvoiceId}/pdf`, {});
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);

            const validationResult = client.validateResponse(invoicePdfResponseSchema, response);
            expect(validationResult).to.be.true;
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error getting invoice PDF: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });
    it('should generate OP for invoice by partner', async function() {
        const testPaymentId = Config.getTestPaymentId();
        if (!testPaymentId) {
            this.skip(); // Skip test if no test payment ID configured
        }

        const schemaPath = join(process.cwd(), 'test/schema/sdk/sdkGetPaymentOpResponse.json');
        const paymentOpResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.get(`/sdk/bills/payments/${testPaymentId}/op`, {});
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);

            const validationResult = client.validateResponse(paymentOpResponseSchema, response);
            expect(validationResult).to.be.true;
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error generating OP for invoice: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });
});
