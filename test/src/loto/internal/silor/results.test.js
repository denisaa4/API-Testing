import ApiHelper from '../../../utils/apiHelper.js';
import { expect } from 'chai';
import ApiClient from '../../../utils/apiClient.js';
import AuthDataResolver from '../../../utils/authDataResolver.js';
import { readFileSync } from 'fs';
import { join } from 'path';

describe('Loto Internal - Silor Results', function() {
    let client;

    before(async function() {
        // Perform authentication
        const pagoAppClient = new ApiClient(true);
        const authClient = new ApiHelper(pagoAppClient);
        const authTokenRequest = AuthDataResolver.getAuthRequest('loto');
        const authResponse = await authClient.post(`${pagoAppClient.host}/authentication/uaa/oauth/token`, authTokenRequest, true);
        global.accessToken = authResponse.access_token;

        // Initialize client for tests
        const apiClient = new ApiClient();
        client = new ApiHelper(apiClient);
    });

    describe('GET /internal/silor/results/win-vars', function() {
        it('should get win-vars files list', async function() {
            try {
                const response = await client.get('/pago-loto/internal/silor/results/win-vars');
                expect(response).to.exist;
                expect(response).to.be.an('object');
            } catch (error) {
                if (error.response && error.response.status === 403) {
                    this.skip('Insufficient permissions for internal endpoint');
                } else {
                    throw error;
                }
            }
        });
    });

    describe('POST /internal/silor/results/win-vars', function() {
        it('should import win-vars without fileName', async function() {
            try {
                const response = await client.post('/pago-loto/internal/silor/results/win-vars');
                expect(response).to.exist;
            } catch (error) {
                if (error.response && error.response.status === 403) {
                    this.skip('Insufficient permissions for internal endpoint');
                } else {
                    throw error;
                }
            }
        });

        it('should import win-vars with fileName', async function() {
            const params = { fileName: 'test-file.json' };

            try {
                const response = await client.post('/pago-loto/internal/silor/results/win-vars', {}, params);
                expect(response).to.exist;
            } catch (error) {
                if (error.response && [403, 404].includes(error.response.status)) {
                    this.skip('Insufficient permissions or file not found');
                } else {
                    throw error;
                }
            }
        });
    });

    describe('GET /internal/silor/results/winnings', function() {
        it('should get winnings files list', async function() {
            try {
                const response = await client.get('/pago-loto/internal/silor/results/winnings');
                expect(response).to.exist;
                expect(response).to.be.an('object');
            } catch (error) {
                if (error.response && error.response.status === 403) {
                    this.skip('Insufficient permissions for internal endpoint');
                } else {
                    throw error;
                }
            }
        });
    });

    describe('POST /internal/silor/results/winnings', function() {
        it('should import winnings without fileName', async function() {
            try {
                const response = await client.post('/pago-loto/internal/silor/results/winnings');
                expect(response).to.exist;
            } catch (error) {
                if (error.response && error.response.status === 403) {
                    this.skip('Insufficient permissions for internal endpoint');
                } else {
                    throw error;
                }
            }
        });

        it('should import winnings with fileName', async function() {
            const params = { fileName: 'test-file.json' };

            try {
                const response = await client.post('/pago-loto/internal/silor/results/winnings', {}, params);
                expect(response).to.exist;
            } catch (error) {
                if (error.response && [403, 404].includes(error.response.status)) {
                    this.skip('Insufficient permissions or file not found');
                } else {
                    throw error;
                }
            }
        });
    });
});
