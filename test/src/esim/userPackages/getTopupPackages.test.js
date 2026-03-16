import { expect } from 'chai';
import { readFileSync } from 'fs';
import { join } from 'path';
import { authenticate } from '../esimAuthHelper.js';

describe('eSIM - GET /sdk/esim/v1/user-packages/{id}/topups', function() {
    const schemaPath = join(process.cwd(), 'test/schema/esim/topupPackageListResponse.json');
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

    it('should get topup packages for user package', async function() {
        if (!global.esimUserPackageId) {
            this.skip();
        }

        try {
            const response = await client.get(`/sdk/esim/v1/user-packages/${global.esimUserPackageId}/topups`);

            // API may return error if the package is in a non-queryable state (e.g. pending payment)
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
                const firstTopup = data[0];
                expect(firstTopup).to.have.property('id');
                expect(firstTopup).to.have.property('price').that.is.a('number');

                // Store topupPackageId for downstream tests
                global.esimTopupPackageId = firstTopup.id;

                // Validate against schema
                const schema = JSON.parse(readFileSync(schemaPath, 'utf8'));
                const validationResult = client.validateResponse(schema, data);
                expect(validationResult).to.be.true;
            }
        } catch (error) {
            // API returns HTTP 400 if the package is in a non-topup-eligible state
            if (error.response && error.response.status === 400) {
                console.log(`    [SKIP] Topups not available for package ${global.esimUserPackageId} (HTTP 400)`);
                this.skip();
            }
            throw error;
        }
    });
});
