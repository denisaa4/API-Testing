import { expect } from 'chai';
import { authenticate } from '../esimAuthHelper.js';

describe('eSIM - GET /sdk/esim/v1/user-packages/{id}/invoices/{invoiceId}/pdf', function() {
    let client;

    before(async function() {
        client = await authenticate();

        // Ensure we have a userPackageId from previous tests
        if (!global.esimUserPackageId) {
            const userPackagesResponse = await client.get('/sdk/esim/v1/user-packages');
            const userPackagesData = userPackagesResponse.data;
            if (userPackagesData && userPackagesData.length > 0) {
                global.esimUserPackageId = userPackagesData[0].userPackageId;
            }
        }
    });

    it('should get PDF for valid invoiceId', async function() {
        if (!global.esimUserPackageId || !global.esimInvoiceId) {
            this.skip('No userPackageId or invoiceId available - run getPackageInvoices test first');
        }

        try {
            const response = await client.get(`/sdk/esim/v1/user-packages/${global.esimUserPackageId}/invoices/${global.esimInvoiceId}/pdf`);

            expect(response).to.have.property('error', false);
            expect(response).to.have.property('data');
            expect(response.data).to.exist;
        } catch (error) {
            if (error.response && error.response.status === 404) {
                console.log(`    [SKIP] PDF not yet generated for invoice ${global.esimInvoiceId}`);
                this.skip();
            }
            throw error;
        }
    });

    it('should return error for non-existent invoiceId', async function() {
        if (!global.esimUserPackageId) {
            this.skip('No userPackageId available');
        }

        try {
            await client.get(`/sdk/esim/v1/user-packages/${global.esimUserPackageId}/invoices/999999999/pdf`);
            expect.fail('Expected error for non-existent invoiceId');
        } catch (error) {
            expect(error.response).to.exist;
            expect([400, 404]).to.include(error.response.status);
        }
    });
});
