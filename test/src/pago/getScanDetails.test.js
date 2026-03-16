import { readFileSync } from 'fs';
import { join } from 'path';
import ApiHelper from '../utils/apiHelper.js';
import { expect } from 'chai';
import ApiClient from '../utils/apiClient.js';

describe('ScanDetails', function() {
    it('should get scan details', async function() {
        var apiPagoClient = new ApiClient()
        var client = new ApiHelper(apiPagoClient);

        try {
            const response = await client.get(`${apiPagoClient.host}/providers/national_electric_service_spa.crawler/?barcode=PAGOPA%7C002%7C305000009591617281%7C09633951000%7C12154`, { });
            expect(response.length).to.be.greaterThan(0);
        } catch (error) {
            expect(
                error.isAxiosError,
                `Error scanning details: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });
});
