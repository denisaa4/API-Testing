import { expect } from 'chai';
import { readFileSync } from 'fs';
import { join } from 'path';
import { authenticate } from '../esimAuthHelper.js';

describe('eSIM - GET /sdk/esim/v1/user-packages/{id}/invoices', function() {
    const schemaPath = join(process.cwd(), 'test/schema/esim/invoiceListResponse.json');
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

    it('should get invoices for user package', async function() {
        if (!global.esimUserPackageId) {
            this.skip();
        }

        const response = await client.get(`/sdk/esim/v1/user-packages/${global.esimUserPackageId}/invoices`);

        // API may return error if the package is in a non-queryable state
        if (response.error === true) {
            expect(response).to.have.property('error', true);
            expect(response).to.have.property('errorMsg');
            return;
        }

        expect(response).to.have.property('error', false);
        expect(response).to.have.property('data');

        const data = response.data;
        expect(data).to.be.an('array');

        if (data.length > 0) {
            const firstInvoice = data[0];
            expect(firstInvoice).to.have.property('invoiceId');
            expect(firstInvoice).to.have.property('invoiceNumber').that.is.a('string');

            // Store invoiceId for downstream PDF test
            global.esimInvoiceId = firstInvoice.invoiceId;

            // Validate against schema
            const schema = JSON.parse(readFileSync(schemaPath, 'utf8'));
            const validationResult = client.validateResponse(schema, data);
            expect(validationResult).to.be.true;
        }
    });

    it('should return error for invalid userPackageId', async function() {
        try {
            const response = await client.get('/sdk/esim/v1/user-packages/999999999/invoices');
            // If API returns 200 with error body
            expect(response).to.have.property('error', true);
        } catch (error) {
            // API returns HTTP error
            expect(error.response).to.exist;
            expect([400, 404, 422]).to.include(error.response.status);
        }
    });
});
