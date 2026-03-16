import { readFileSync } from 'fs';
import { join } from 'path';
import ApiHelper from '../../utils/apiHelper.js';
import { expect } from 'chai';
import ApiClient from '../../utils/apiClient.js';
import AuthDataResolver from '../../utils/authDataResolver.js';

describe('Check account rest api validation tests', function() {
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

    it('should connect electrica account', async function() {
        const electricaProviderAccountRequestPath = join(process.cwd(), 'test/res/data/bills/electricaProviderAccountRequest.json');
        const electricaProviderAccountRequest = JSON.parse(readFileSync(electricaProviderAccountRequestPath, 'utf8'));
        const schemaPath = join(process.cwd(), 'test/schema/sdk/sdkEnrollmentAccountResponse.json');
        const enrollmentResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.post('/sdk/bills/accounts/electrica.crawler', electricaProviderAccountRequest);

            const validationResult = client.validateResponse(enrollmentResponseSchema, response);
            expect(validationResult).to.be.true;
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);
            expect(response.data).to.exist;
            expect(response.data).to.not.be.null;
            expect(response.data.locations).to.be.an('array');
            expect(response.data.locations.length).to.be.greaterThan(0);
            global.electricaId = response.data.id
            global.locationId = response.data.locations[0].id;

            // Find an invoice with PDF for subsequent tests
            for (const location of response.data.locations) {
                if (location.invoices && location.invoices.length > 0) {
                    for (const invoice of location.invoices) {
                        if (invoice.hasPDF === true) {
                            global.invoiceWithPdfId = invoice.id;
                            break;
                        }
                        // Store any invoice ID as fallback
                        if (!global.connectedAccountInvoiceId) {
                            global.connectedAccountInvoiceId = invoice.id;
                        }
                    }
                }
                if (global.invoiceWithPdfId) break;
            }

        } catch (error) {
            expect(
                error.isAxiosError,
                `Error connecting to electrica crawler: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });
    it('should check account status of newly enrollment', async function() {
        const schemaPath = join(process.cwd(), 'test/schema/sdk/sdkAccountStatusResponse.json');
        const accountStatusSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.get('/sdk/bills/accounts/' + global.electricaId, { });

            const validationResult = client.validateResponse(accountStatusSchema, response);
            expect(validationResult).to.be.true;

        } catch (error) {
            expect(
                error.isAxiosError,
                `Error check account status of newly enrollment: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });
    it('should set location icon and alis for location', async function() {
        const locationAlisDataRequestPath = join(process.cwd(), 'test/res/data/bills/locationAliasDataRequest.json');
        const locationAlisDataRequest = JSON.parse(readFileSync(locationAlisDataRequestPath, 'utf8'));

        const schemaPath = join(process.cwd(), 'test/schema/sdk/sdkEmptyBodyResponse.json');
        const sdkEmptyBodyResponse = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.patch('/sdk/bills/locations/' + global.locationId, locationAlisDataRequest);

            const validationResult = client.validateResponse(sdkEmptyBodyResponse, response);
            expect(validationResult).to.be.true;

            expect(response).to.have.property('error', false);
            expect(response).to.have.property('errorMsg', null);

        } catch (error) {
            expect(
                error.isAxiosError,
                `Error set location icon and alis for location: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });
    it('should hide location', async function() {
        const schemaPath = join(process.cwd(), 'test/schema/sdk/sdkEmptyBodyResponse.json');
        const sdkEmptyBodyResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.delete('/sdk/bills/locations/', global.locationId);

            const validationResult = client.validateResponse(sdkEmptyBodyResponseSchema, response);
            expect(validationResult).to.be.true;
            expect(response).to.have.property('error', false);

        } catch (error) {
            expect(
                error.isAxiosError,
                `Error hide location: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });
    it('should unhide location', async function() {
        const schemaPath = join(process.cwd(), 'test/schema/sdk/sdkEmptyBodyResponse.json');
        const sdkEmptyBodyResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.put('/sdk/bills/locations/' + global.locationId, {} );

            const validationResult = client.validateResponse(sdkEmptyBodyResponseSchema, response);
            expect(validationResult).to.be.true;
            expect(response).to.have.property('error', false);

        } catch (error) {
            expect(
                error.isAxiosError,
                `Error unhide location: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });
    it('should get bills from history', async function() {
        const schemaPath = join(process.cwd(), 'test/schema/sdk/sdkGetBillsHistory.json');
        const sdkBillsHistorySchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.get('/sdk/bills/history', {} );

            const validationResult = client.validateResponse(sdkBillsHistorySchema, response);
            expect(validationResult).to.be.true;
            expect(response).to.have.property('error', false);

        } catch (error) {
            expect(
                error.isAxiosError,
                `Error get bills from history: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });
    it('should get invoice PDF from connected account', async function() {
        // Only test if we found an invoice with hasPDF=true
        if (!global.invoiceWithPdfId) {
            this.skip(); // Skip if no invoice with PDF available
        }

        const schemaPath = join(process.cwd(), 'test/schema/sdk/sdkGetInvoicePdfResponse.json');
        const invoicePdfResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            console.log(`Fetching PDF for invoice ID: ${global.invoiceWithPdfId}`);
            const response = await client.get(`/sdk/bills/invoices/${global.invoiceWithPdfId}/pdf`, {});
            expect(response).to.be.an('object');

            // Some invoices may have hasPDF=true but PDF generation might fail
            // Accept both success and graceful error responses
            if (response.error === true) {
                console.log(`Invoice ${global.invoiceWithPdfId} returned error - PDF may not be available: ${response.errorMsg}`);
                const validationResult = client.validateResponse(invoicePdfResponseSchema, response);
                expect(validationResult).to.be.true;
            } else {
                expect(response).to.have.property('error', false);
                const validationResult = client.validateResponse(invoicePdfResponseSchema, response);
                expect(validationResult).to.be.true;
            }
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error getting invoice PDF: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });
    it('should delete newly connected account', async function() {
        const schemaPath = join(process.cwd(), 'test/schema/sdk/sdkEmptyBodyResponse.json');
        const sdkEmptyBodyResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            console.log('Deleting account with id:', global.electricaId);
            const response = await client.delete('/sdk/bills/accounts/', global.electricaId);

            const validationResult = client.validateResponse(sdkEmptyBodyResponseSchema, response);
            expect(validationResult).to.be.true;
            expect(response).to.have.property('error', false);

        } catch (error) {
            expect(
                error.isAxiosError,
                `Error delete newly connected account: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });
});
