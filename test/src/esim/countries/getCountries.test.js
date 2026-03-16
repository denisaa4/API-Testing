import { expect } from 'chai';
import { readFileSync } from 'fs';
import { join } from 'path';
import { authenticate } from '../esimAuthHelper.js';

describe('eSIM - GET /sdk/esim/v1/countries', function() {
    const schemaPath = join(process.cwd(), 'test/schema/esim/countryListResponse.json');
    let client;

    before(async function() {
        client = await authenticate();
    });

    it('should get countries list with valid structure', async function() {
        const response = await client.get('/sdk/esim/v1/countries');

        expect(response).to.have.property('error', false);
        expect(response).to.have.property('data');

        const data = response.data;
        expect(data).to.have.property('countries').that.is.an('array').and.is.not.empty;

        // Validate country structure
        const firstCountry = data.countries[0];
        expect(firstCountry).to.have.property('countryId');
        expect(firstCountry).to.have.property('name').that.is.a('string');

        // Store countryId for downstream tests
        global.esimCountryId = firstCountry.countryId;

        // Store regionId if regions exist
        if (data.regions && data.regions.length > 0) {
            const firstRegion = data.regions[0];
            global.esimRegionId = firstRegion.id;
        }

        // Validate against schema
        const schema = JSON.parse(readFileSync(schemaPath, 'utf8'));
        const validationResult = client.validateResponse(schema, data);
        expect(validationResult).to.be.true;
    });
});
