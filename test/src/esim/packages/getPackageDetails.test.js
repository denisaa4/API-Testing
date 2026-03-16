import { expect } from 'chai';
import { readFileSync } from 'fs';
import { join } from 'path';
import { authenticate } from '../esimAuthHelper.js';

describe('eSIM - GET /sdk/esim/v1/packages/{packageId}', function() {
    const schemaPath = join(process.cwd(), 'test/schema/esim/packageDetailResponse.json');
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

    it('should get package details by id', async function() {
        if (!global.esimPackageId) {
            this.skip();
        }

        const response = await client.get(`/sdk/esim/v1/packages/${global.esimPackageId}`);

        expect(response).to.have.property('error', false);
        expect(response).to.have.property('data');

        const data = response.data;
        expect(data).to.have.property('id');
        expect(data).to.have.property('price').that.is.a('number');

        // Validate against schema
        const schema = JSON.parse(readFileSync(schemaPath, 'utf8'));
        const validationResult = client.validateResponse(schema, data);
        expect(validationResult).to.be.true;
    });

    it('should return error for invalid package id', async function() {
        try {
            const response = await client.get('/sdk/esim/v1/packages/999999999');
            // If API returns 200 with error body
            expect(response).to.have.property('error', true);
        } catch (error) {
            // API returns HTTP error
            expect(error.response).to.exist;
            expect([400, 404]).to.include(error.response.status);
        }
    });
});
