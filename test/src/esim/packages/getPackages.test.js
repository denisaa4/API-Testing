import { expect } from 'chai';
import { readFileSync } from 'fs';
import { join } from 'path';
import { authenticate } from '../esimAuthHelper.js';

describe('eSIM - GET /sdk/esim/v1/packages', function() {
    const schemaPath = join(process.cwd(), 'test/schema/esim/packageListResponse.json');
    let client;

    before(async function() {
        client = await authenticate();

        // Ensure we have a countryId from GET /countries test
        if (!global.esimCountryId) {
            const countriesResponse = await client.get('/sdk/esim/v1/countries');
            const countriesData = countriesResponse.data;
            if (countriesData.countries && countriesData.countries.length > 0) {
                global.esimCountryId = countriesData.countries[0].countryId;
            }
            if (countriesData.regions && countriesData.regions.length > 0) {
                const firstRegion = countriesData.regions[0];
                global.esimRegionId = firstRegion.id;
            }
        }
    });

    it('should get packages by country', async function() {
        if (!global.esimCountryId) {
            this.skip();
        }

        const response = await client.get('/sdk/esim/v1/packages', { country: global.esimCountryId });

        expect(response).to.have.property('error', false);
        expect(response).to.have.property('data');

        const data = response.data;
        expect(data).to.be.an('array').and.is.not.empty;

        // Validate package structure
        const firstPackage = data[0];
        expect(firstPackage).to.have.property('id');
        expect(firstPackage).to.have.property('price').that.is.a('number');

        // Store packageId for downstream tests
        global.esimPackageId = firstPackage.id;

        // Validate against schema
        const schema = JSON.parse(readFileSync(schemaPath, 'utf8'));
        const validationResult = client.validateResponse(schema, data);
        expect(validationResult).to.be.true;
    });

    it('should get packages by region', async function() {
        if (!global.esimRegionId) {
            this.skip();
        }

        const response = await client.get('/sdk/esim/v1/packages', { region: global.esimRegionId });

        expect(response).to.have.property('error', false);
        expect(response).to.have.property('data');

        const data = response.data;
        expect(data).to.be.an('array');

        if (data.length > 0) {
            const firstPackage = data[0];
            expect(firstPackage).to.have.property('id');
            expect(firstPackage).to.have.property('price').that.is.a('number');
        }

        // Validate against schema
        const schema = JSON.parse(readFileSync(schemaPath, 'utf8'));
        const validationResult = client.validateResponse(schema, data);
        expect(validationResult).to.be.true;
    });

    it('should get global packages', async function() {
        const response = await client.get('/sdk/esim/v1/packages', { global: true });

        expect(response).to.have.property('error', false);
        expect(response).to.have.property('data');

        const data = response.data;
        expect(data).to.be.an('array');

        if (data.length > 0) {
            const firstPackage = data[0];
            expect(firstPackage).to.have.property('id');
            expect(firstPackage).to.have.property('price').that.is.a('number');
        }

        // Validate against schema
        const schema = JSON.parse(readFileSync(schemaPath, 'utf8'));
        const validationResult = client.validateResponse(schema, data);
        expect(validationResult).to.be.true;
    });
});
