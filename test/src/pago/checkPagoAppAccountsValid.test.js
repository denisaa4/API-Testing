import { readFileSync } from 'fs';
import { join } from 'path';
import ApiHelper from '../utils/apiHelper.js';
import { expect } from 'chai';
import ApiClient from '../utils/apiClient.js';
import AuthDataResolver from '../utils/authDataResolver.js';



describe('Pago App AuthRequest', function() {
    it('should get an auth token', async function() {
        const authPagoAppRequest = AuthDataResolver.getAuthRequest('pago');
        
        var pagoAppClient = new ApiClient(true)
        var client = new ApiHelper(pagoAppClient);

        try {
            const response = await client.post(`${pagoAppClient.host}/authentication/uaa/oauth/token`, authPagoAppRequest, true);
            expect(response).to.have.property('access_token');
            global.accessToken = response.access_token;

        } catch (error) {
            expect(
                error.isAxiosError,
                `Error during authentication: ${JSON.stringify(error.response?.data)} | ${error.message}`
            ).to.be.false;
        }
    });
    it('should get accounts pending validation', async function() {
            var apiPagoClient = new ApiClient()
            var client = new ApiHelper(apiPagoClient);
    
            try {
                const response = await client.get(`${apiPagoClient.host}/pos_v1_1/account/validate-v2`, { });
                expect(response.data).to.not.be.null;
            } catch (error) {
                expect(
                    error.isAxiosError,
                    `Error on accounts pending validation: ${JSON.stringify(error.response?.data)} | ${error.message}`
                ).to.be.false;
            }
        });
    it('should get suspended accounts', async function() {
            var apiPagoClient = new ApiClient()
            var client = new ApiHelper(apiPagoClient);
    
            try {
                const response = await client.get(`${apiPagoClient.host}/pos_v1_1/account/suspect-accounts`, { });
                expect(response.length).to.be.greaterThan(0);
            } catch (error) {
                expect(
                    error.isAxiosError,
                    `Error on suspended accounts: ${JSON.stringify(error.response?.data)} | ${error.message}`
                ).to.be.false;
            }
        });
    it('should get accounts pending validation', async function() {
            var apiPagoClient = new ApiClient()
            var client = new ApiHelper(apiPagoClient);
    
            try {
                const response = await client.get(`${apiPagoClient.host}/pos_v1_1/account/validate-v2`, { });
                expect(response.length).to.be.greaterThan(0);
            } catch (error) {
                expect(
                    error.isAxiosError,
                    `Error on accounts pending validation: ${JSON.stringify(error.response?.data)} | ${error.message}`
                ).to.be.false;
            }
        });
        it('should get the top providers list', async function() {
            var apiPagoClient = new ApiClient()
            var client = new ApiHelper(apiPagoClient);
    
            try {
                const response = await client.get(`${apiPagoClient.host}/providers/top-scanned/15`, { });
                expect(response.length).to.be.greaterThan(0);
            } catch (error) {
                expect(
                    error.isAxiosError,
                    `Error fetching top providers list: ${JSON.stringify(error.response?.data)} | ${error.message}`
                ).to.be.false;
            }
        });
        it('should get suspect accounts', async function() {
            var apiPagoClient = new ApiClient()
            var client = new ApiHelper(apiPagoClient);
    
            try {
                const response = await client.get(`${apiPagoClient.host}/account/suspect-accounts`, { });
                expect(response.length).to.be.greaterThan(0);
            } catch (error) {
                expect(
                    error.isAxiosError,
                    `Error on suspected accounts: ${JSON.stringify(error.response?.data)} | ${error.message}`
                ).to.be.false;
            }
        });
        it('should get accounts', async function() {
            var apiPagoClient = new ApiClient()
            var client = new ApiHelper(apiPagoClient);
    
            try {
                const response = await client.get(`${apiPagoClient.host}/pos_v1_1/account/getAccount/{posUUID}/false`, { });
                //expect(response.length).to.be.above(0);
            } catch (error) {
                expect(
                    error.isAxiosError,
                    `Error on accounts: ${JSON.stringify(error.response?.data)} | ${error.message}`
                ).to.be.false;
            }
        });
        it('should get fetch accounts', async function() {
            var apiPagoClient = new ApiClient()
            var client = new ApiHelper(apiPagoClient);
    
            try {
                const response = await client.get(`${apiPagoClient.host}/pos_v1_1/provider/fetch/1`, { });
                //expect(response.length).to.be.above(0);
            } catch (error) {
                expect(
                    error.isAxiosError,
                    `Error on fetching accounts: ${JSON.stringify(error.response?.data)} | ${error.message}`
                ).to.be.false;
            }
        });
        it('should get user referees', async function() {
            var apiPagoClient = new ApiClient()
            var client = new ApiHelper(apiPagoClient);
    
            try {
                const response = await client.get(`${apiPagoClient.host}/pos_v1_1/enrolment/referees/c9104040134847069cd2f147f4c46ddc`, { });
                expect(response.length).to.be.above(0);
            } catch (error) {
                expect(
                    error.isAxiosError,
                    `Error on getting user referees: ${JSON.stringify(error.response?.data)} | ${error.message}`
                ).to.be.false;
            }
        });
});
