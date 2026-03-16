import { expect } from 'chai';
import { readFileSync } from 'fs';
import { join } from 'path';
import { authenticate } from '../esimAuthHelper.js';

describe('eSIM - GET /sdk/esim/v1/user-packages', function() {
    const schemaPath = join(process.cwd(), 'test/schema/esim/userPackageListResponse.json');
    let client;

    before(async function() {
        client = await authenticate();
    });

    it('should get user packages list', async function() {
        const response = await client.get('/sdk/esim/v1/user-packages');

        expect(response).to.have.property('error', false);
        expect(response).to.have.property('data');

        const data = response.data;
        expect(data).to.be.an('array');

        if (data.length > 0) {
            const firstPackage = data[0];
            expect(firstPackage).to.have.property('userPackageId');

            // Store userPackageId for downstream tests if available
            global.esimUserPackageId = firstPackage.userPackageId;

            // Validate against schema
            const schema = JSON.parse(readFileSync(schemaPath, 'utf8'));
            const validationResult = client.validateResponse(schema, data);
            expect(validationResult).to.be.true;
        }
    });
});
