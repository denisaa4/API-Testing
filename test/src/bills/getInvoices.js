import ApiHelper from '../utils/apiHelper.js';
import { expect } from 'chai';
import ApiClient from '../utils/apiClient.js';

describe('Accountslist', function() {
    it('should get the active accounts list', async function() {
        var sdkClient = new ApiClient()
        var client = new ApiHelper(sdkClient);

        try {
            const response = await client.get(`${sdkClient.host}/sdk/bills/accounts`, { });
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);
            expect(response.data).to.be.an('object');
            expect(response.data.activeAccounts.length).to.be.greaterThan(0);
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error fetching provider list: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });
});
