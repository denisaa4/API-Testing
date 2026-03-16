import ApiHelper from '../utils/apiHelper.js';
import { expect } from 'chai';
import ApiClient from '../utils/apiClient.js';

describe('UserAddresses', function() {
    it('should get user addresses list', async function() {
        var sdkClient = new ApiClient()
        var client = new ApiHelper(sdkClient);

        try {
            const response = await client.get(`${sdkClient.host}/sdk/rca/addresses`, { });
            expect(response).to.have.property('error', false);
            expect(response.data).to.be.an('array');
            expect(response.data.length).to.be.greaterThan(0);
            expect(response.data[0]).to.have.property('uuid');
            global.uuid = response.data[0].uuid;
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error getting user addresses list: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });
});
