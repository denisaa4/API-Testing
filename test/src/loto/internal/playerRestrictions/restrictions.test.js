import ApiHelper from '../../../utils/apiHelper.js';
import { expect } from 'chai';
import ApiClient from '../../../utils/apiClient.js';
import AuthDataResolver from '../../../utils/authDataResolver.js';
import { readFileSync } from 'fs';
import { join } from 'path';

describe('Loto Internal - Player Restrictions', function() {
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

    describe('GET /internal/player-restrictions/files', function() {
        it('should get player restrictions files list', async function() {
            try {
                const response = await client.get('/pago-loto/internal/player-restrictions/files');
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

    describe('GET /internal/player-restrictions/files/{fileName}', function() {
        it('should get specific player restrictions file', async function() {
            try {
                // First get file list
                const filesResponse = await client.get('/pago-loto/internal/player-restrictions/files');

                if (filesResponse && Object.keys(filesResponse).length > 0) {
                    const fileName = Object.keys(filesResponse)[0];
                    const response = await client.get(`/pago-loto/internal/player-restrictions/files/${fileName}`);

                    expect(response).to.exist;
                    expect(response).to.be.an('object');
                } else {
                    this.skip('No player restriction files available');
                }
            } catch (error) {
                if (error.response && error.response.status === 403) {
                    this.skip('Insufficient permissions for internal endpoint');
                } else {
                    throw error;
                }
            }
        });
    });

    describe('PATCH /internal/player-restrictions/', function() {
        it('should sync player restrictions', async function() {
            try {
                const response = await client.patch('/pago-loto/internal/player-restrictions/');
                expect(response).to.exist;
            } catch (error) {
                if (error.response && error.response.status === 403) {
                    this.skip('Insufficient permissions for internal endpoint');
                } else {
                    throw error;
                }
            }
        });
    });

    describe('PATCH /internal/player-restrictions/{fileName}', function() {
        it('should sync specific player restrictions file', async function() {
            const fileName = 'test-restrictions.json';

            try {
                const response = await client.patch(`/pago-loto/internal/player-restrictions/${fileName}`);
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

    describe('POST /internal/player-restrictions/onjn', function() {
        it('should import from ONJN without googleSheetsUrl', async function() {
            try {
                const response = await client.post('/pago-loto/internal/player-restrictions/onjn');
                expect(response).to.exist;
            } catch (error) {
                if (error.response && error.response.status === 403) {
                    this.skip('Insufficient permissions for internal endpoint');
                } else {
                    throw error;
                }
            }
        });

        it('should import from ONJN with googleSheetsUrl', async function() {
            const params = { googleSheetsUrl: 'https://docs.google.com/spreadsheets/test' };

            try {
                const response = await client.post('/pago-loto/internal/player-restrictions/onjn', {}, params);
                expect(response).to.exist;
            } catch (error) {
                if (error.response && [403, 400].includes(error.response.status)) {
                    this.skip('Insufficient permissions or invalid URL');
                } else {
                    throw error;
                }
            }
        });
    });
});
