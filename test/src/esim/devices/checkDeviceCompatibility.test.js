import { expect } from 'chai';
import { readFileSync } from 'fs';
import { join } from 'path';
import { authenticate } from '../esimAuthHelper.js';

describe('eSIM - GET /sdk/esim/v1/devices', function() {
    const schemaPath = join(process.cwd(), 'test/schema/esim/deviceCompatibilityResponse.json');
    let client;

    before(async function() {
        client = await authenticate();
    });

    it('should check device compatibility with valid model', async function() {
        const response = await client.get('/sdk/esim/v1/devices', { model: 'iPhone 15' });

        expect(response).to.have.property('error', false);
        expect(response).to.have.property('data');

        const data = response.data;
        expect(data).to.have.property('isCompatible').that.is.a('boolean');

        // Validate against schema
        const schema = JSON.parse(readFileSync(schemaPath, 'utf8'));
        const validationResult = client.validateResponse(schema, data);
        expect(validationResult).to.be.true;
    });

    it('should handle unknown device model', async function() {
        const response = await client.get('/sdk/esim/v1/devices', { model: 'UnknownDevice12345' });

        expect(response).to.have.property('error', false);
        expect(response).to.have.property('data');

        const data = response.data;
        expect(data).to.have.property('isCompatible').that.is.a('boolean');
    });
});
