import ApiHelper from '../utils/apiHelper.js';
import { expect } from 'chai';
import ApiClient from '../utils/apiClient.js';

describe('DeleteCar', function() {
    it('should delete a car', async function() {
        var sdkClient = new ApiClient()
        var client = new ApiHelper(sdkClient);

        try {
            const response = await client.delete(`${sdkClient.host}/sdk/rca/cars/`, global.carUuid);
            expect(response).to.be.an('object');
            expect(response).to.have.property('error', false);
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error deleting car: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });
});
