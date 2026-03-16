import { readFileSync } from 'fs';
import { join } from 'path';
import ApiHelper from '../../utils/apiHelper.js';
import { expect } from 'chai';
import ApiClient from '../../utils/apiClient.js';
import AuthDataResolver from '../../utils/authDataResolver.js';
import JsonHelper from '../../utils/jsonHelper.js';

describe('Check scan bill rest api validation tests', function () {
    let client;

    before(async function () {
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

    it('should get the barcode details', async function () {
        const schemaPath = join(process.cwd(), 'test/schema/sdk/sdkGetBarcodeDetailsResponse.json');
        const barcodeDetailsResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.get('/sdk/bills/providers/aquabis.crawler', { barcode: "007759991280811240100000008289" });
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);

            const validationResult = client.validateResponse(barcodeDetailsResponseSchema, response);
            expect(validationResult).to.be.true;
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error get the barcode details: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });
    it('should scan electrica invoice', async function () {
        const scanInvoiceRequestPath = join(process.cwd(), 'test/res/data/bills/scanInvoiceRequest.json');
        const scanInvoicerequest = JSON.parse(readFileSync(scanInvoiceRequestPath, 'utf8'));

        const schemaPath = join(process.cwd(), 'test/schema/sdk/sdkPostScanInvoiceResponse.json');
        const scanInvoiceResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.post('/sdk/bills/invoices/electrica.crawler', scanInvoicerequest);
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);

            const validationResult = client.validateResponse(scanInvoiceResponseSchema, response);
            expect(validationResult).to.be.true;

            global.scanInvoiceId = response.data.invoice.id;
            global.scannedInvoiceDueDate = response.data.invoice.dueDate;
            global.scanInvoiceHasPdf = response.data.invoice.hasPDF;

        } catch (error) {
            expect(
                error.isAxiosError,
                `Error scan electrica invoice: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });
    it('should set new due date to previously scanned invoice', async function () {
        if (!global.scanInvoiceId) {
            this.skip(); // Skip if scan invoice test failed
        }

        const invoiceDueDateRequestPath = join(process.cwd(), 'test/res/data/bills/scanInvoiceSetDueDateRequest.json');
        const setInvoiceDuewDateRequest = JSON.parse(readFileSync(invoiceDueDateRequestPath, 'utf8'));

        const schemaPath = join(process.cwd(), 'test/schema/sdk/sdkEmptyBodyResponse.json');
        const sdkEmptyBodyResponse = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.post('/sdk/bills/invoices/' + global.scanInvoiceId + '/dueDate', setInvoiceDuewDateRequest);
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);
            expect(response).to.have.property('errorMsg', null);

            const validationResult = client.validateResponse(sdkEmptyBodyResponse, response);
            expect(validationResult).to.be.true;

        } catch (error) {
            expect(
                error.isAxiosError,
                `Error set new due date to previously scanned invoice: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });
    it('should mark as paid (delete) previously scanned invoice', async function () {
        // Skip: Invoice deletion is handled by checkInvoiceDelete.test.js to allow PDF test to run first
        this.skip();

        if (!global.scanInvoiceId || !global.scannedInvoiceDueDate) {
            this.skip(); // Skip if scan invoice test failed or due date not set
        }

        const markAsPaidScannedInvoicePath = join(process.cwd(), 'test/res/data/bills/markAsPaidScannedInvoiceRequest.json');
        const markAsPaidScannedInvoiceRequest = JSON.parse(readFileSync(markAsPaidScannedInvoicePath, 'utf8'));
        JsonHelper.updateJsonProperty(markAsPaidScannedInvoicePath, "dueDate", global.scannedInvoiceDueDate);

        const schemaPath = join(process.cwd(), 'test/schema/sdk/sdkEmptyBodyResponse.json');
        const sdkEmptyBodyResponse = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.delete('/sdk/bills/invoices/' + global.scanInvoiceId, '', markAsPaidScannedInvoiceRequest);
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);
            expect(response).to.have.property('errorMsg', null);

            const validationResult = client.validateResponse(sdkEmptyBodyResponse, response);
            expect(validationResult).to.be.true;

        } catch (error) {
            expect(
                error.isAxiosError,
                `Error mark as paid (delete) previously scanned invoice: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });
});
