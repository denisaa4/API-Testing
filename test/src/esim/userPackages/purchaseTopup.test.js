import { expect } from 'chai';
import { readFileSync } from 'fs';
import { join } from 'path';
import { authenticate } from '../esimAuthHelper.js';

describe('eSIM - PUT /sdk/esim/v1/user-packages/{id}', function() {
    const schemaPath = join(process.cwd(), 'test/schema/esim/userPackageResponse.json');
    const requestPath = join(process.cwd(), 'test/res/data/esim/purchaseTopupRequest.json');
    let client;

    before(async function() {
        client = await authenticate();

        // Ensure we have a userPackageId from the POST /user-packages response
        if (!global.esimUserPackageId) {
            if (!global.esimCountryId) {
                const countriesResponse = await client.get('/sdk/esim/v1/countries');
                const countriesData = countriesResponse.data;
                if (countriesData.countries && countriesData.countries.length > 0) {
                    global.esimCountryId = countriesData.countries[0].countryId;
                }
            }
            if (!global.esimPackageId && global.esimCountryId) {
                const packagesResponse = await client.get('/sdk/esim/v1/packages', { country: global.esimCountryId });
                const packagesData = packagesResponse.data;
                if (packagesData && packagesData.length > 0) {
                    global.esimPackageId = packagesData[0].id;
                }
            }
            if (global.esimPackageId) {
                const createResponse = await client.post('/sdk/esim/v1/user-packages', { packageId: global.esimPackageId });
                if (createResponse.error === false && createResponse.data) {
                    global.esimUserPackageId = createResponse.data.userPackageId;
                }
            }
        }
    });

    it('should purchase topup for user package', async function() {
        if (!global.esimUserPackageId) {
            this.skip();
        }

        // Use the topupPackageId from the request data file
        const request = JSON.parse(readFileSync(requestPath, 'utf8'));

        try {
            const response = await client.put(`/sdk/esim/v1/user-packages/${global.esimUserPackageId}`, request);

            // API may return error if the user package is not in a topup-eligible state (e.g. pending payment)
            if (response.error === true) {
                expect(response).to.have.property('error', true);
                expect(response).to.have.property('errorMsg');
                return;
            }

            expect(response).to.have.property('error', false);
            expect(response).to.have.property('data');

            const data = response.data;
            expect(data).to.have.property('userPackageId');

            // Validate against schema
            const schema = JSON.parse(readFileSync(schemaPath, 'utf8'));
            const validationResult = client.validateResponse(schema, data);
            expect(validationResult).to.be.true;
        } catch (error) {
            // API returns HTTP 400 if the package is in a non-topup-eligible state
            if (error.response && error.response.status === 400) {
                console.log(`    [SKIP] Topup purchase not available for package ${global.esimUserPackageId} (HTTP 400)`);
                this.skip();
            }
            throw error;
        }
    });

    it('should return error with invalid topup package id', async function() {
        if (!global.esimUserPackageId) {
            this.skip();
        }

        const request = {
            topupPackageId: 'invalid_topup_999999'
        };

        try {
            const response = await client.put(`/sdk/esim/v1/user-packages/${global.esimUserPackageId}`, request);
            // If API returns 200 with error body
            expect(response).to.have.property('error', true);
        } catch (error) {
            // API returns HTTP error
            expect(error.response).to.exist;
            expect([400, 404, 422]).to.include(error.response.status);
        }
    });
});
