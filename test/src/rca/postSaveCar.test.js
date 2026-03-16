import { readFileSync } from 'fs';
import { join } from 'path';
import ApiHelper from '../utils/apiHelper.js';
import { expect } from 'chai';
import  JsonHelper  from '../utils/jsonHelper.js';
import ApiClient from '../utils/apiClient.js';


describe('PostSaveCar', function() {
    it('should add a carwithout ', async function() {
        const saveCarRequestPath = join(process.cwd(), 'test/res/data/rca/saveCarRequest.json');

        if (global.addressUuid) {
            JsonHelper.updateJsonProperty(saveCarRequestPath, "addressUUID", global.addressUuid);
        } else {
            console.warn('addressUuid is null or empty');
            throw new Error('addressUuid is required but not provided');
        }
        const saveCarRequest = JSON.parse(readFileSync(saveCarRequestPath, 'utf8'));
  
        var sdkClient = new ApiClient()
        var client = new ApiHelper(sdkClient);

        try {
            const response = await client.post(`${sdkClient.host}/sdk/rca/cars`, saveCarRequest);
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);
            expect(response.data).to.be.an('object');
            global.carUuid = response.data.uuid
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error saving car: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });
});
