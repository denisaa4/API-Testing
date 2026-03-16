import { expect } from 'chai';
import { readFileSync } from 'fs';
import { join } from 'path';
import { authenticate } from '../esimAuthHelper.js';

describe('eSIM - POST /sdk/esim/v1/user-packages', function() {
    const schemaPath = join(process.cwd(), 'test/schema/esim/userPackageResponse.json');
    const requestPath = join(process.cwd(), 'test/res/data/esim/createUserPackageRequest.json');
    let client;

    before(async function() {
        client = await authenticate();

        // Ensure we have a packageId from GET /packages test
        if (!global.esimPackageId) {
            if (!global.esimCountryId) {
                const countriesResponse = await client.get('/sdk/esim/v1/countries');
                const countriesData = countriesResponse.data;
                if (countriesData.countries && countriesData.countries.length > 0) {
                    global.esimCountryId = countriesData.countries[0].countryId;
                }
            }
            if (global.esimCountryId) {
                const packagesResponse = await client.get('/sdk/esim/v1/packages', { country: global.esimCountryId });
                const packagesData = packagesResponse.data;
                if (packagesData && packagesData.length > 0) {
                    global.esimPackageId = packagesData[0].id;
                }
            }
        }
    });

    it('should create user package with valid packageId', async function() {
        if (!global.esimPackageId) {
            this.skip();
        }

        const baseRequest = JSON.parse(readFileSync(requestPath, 'utf8'));
        const request = {
            ...baseRequest,
            packageId: global.esimPackageId
        };

        const response = await client.post('/sdk/esim/v1/user-packages', request);

        expect(response).to.have.property('error', false);
        expect(response).to.have.property('data');

        const data = response.data;
        expect(data).to.have.property('userPackageId');

        // Store userPackageId for downstream tests
        global.esimUserPackageId = data.userPackageId;

        // Validate against schema
        const schema = JSON.parse(readFileSync(schemaPath, 'utf8'));
        const validationResult = client.validateResponse(schema, data);
        expect(validationResult).to.be.true;
    });

    it('should return error with invalid packageId', async function() {
        const request = {
            packageId: "invalid_package_999999"
        };

        try {
            const response = await client.post('/sdk/esim/v1/user-packages', request);
            // If API returns 200 with error body
            expect(response).to.have.property('error', true);
        } catch (error) {
            // API returns HTTP error
            expect(error.response).to.exist;
            expect([400, 404, 422]).to.include(error.response.status);
        }
    });
});
