import { readFileSync } from 'fs';
import { join } from 'path';
import ApiHelper from '../utils/apiHelper.js';
import { expect } from 'chai';
import ApiClient from '../utils/apiClient.js';

describe('PostUserAddres', function() {
    it('should add an address', async function() {
        const saveUserAddressRequestPath = join(process.cwd(), 'test/res/data/rca/saveUserAddressRequest.json');
        const saveUserAddressRequest = JSON.parse(readFileSync(saveUserAddressRequestPath, 'utf8'));
        
        var sdkClient = new ApiClient()
        var client = new ApiHelper(sdkClient);

        try {
            const response = await client.post(`${sdkClient.host}/sdk/rca/addresses`, saveUserAddressRequest);
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);
            expect(response.data).to.be.an('object');
            expect(response.data).to.have.property('uuid');
            global.addressUuid = response.data.uuid;
            console.log('Address uuid:', global.addressUuid);
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error saving address: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });
});
