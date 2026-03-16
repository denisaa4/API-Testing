import ApiHelper from '../../../utils/apiHelper.js';
import { expect } from 'chai';
import ApiClient from '../../../utils/apiClient.js';
import AuthDataResolver from '../../../utils/authDataResolver.js';
import { readFileSync } from 'fs';
import { join } from 'path';

describe('Loto Internal - Silor Tickets', function() {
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

    describe('GET /internal/silor/tickets/file', function() {
        it('should get tickets file with valid parameters', async function() {
            const params = {
                gameSessionId: 1,
                gameId: 49,
                dates: '2024-01-01'
            };

            try {
                const response = await client.get('/pago-loto/internal/silor/tickets/file', params);
                expect(response).to.exist;
            } catch (error) {
                if (error.response && [403, 404].includes(error.response.status)) {
                    this.skip('Insufficient permissions or no data for parameters');
                } else {
                    throw error;
                }
            }
        });
    });

    describe('GET /internal/silor/tickets/file-summary', function() {
        it('should get tickets file summary', async function() {
            const params = {
                gameSessionId: 1,
                gameId: 49,
                dates: '2024-01-01'
            };

            try {
                const response = await client.get('/pago-loto/internal/silor/tickets/file-summary', params);
                expect(response).to.exist;
                // Should return byte array (binary data)
            } catch (error) {
                if (error.response && [403, 404].includes(error.response.status)) {
                    this.skip('Insufficient permissions or no data for parameters');
                } else {
                    throw error;
                }
            }
        });
    });

    describe('GET /internal/silor/tickets/file-sha', function() {
        it('should get SHA-256 hash of tickets file', async function() {
            const params = {
                gameSessionId: 1,
                gameId: 49
            };

            try {
                const response = await client.get('/pago-loto/internal/silor/tickets/file-sha', params);
                expect(response).to.exist;
                // Should return SHA-256 hash string
                if (typeof response === 'string') {
                    expect(response).to.match(/^[a-f0-9]{64}$/i);
                }
            } catch (error) {
                if (error.response && [403, 404].includes(error.response.status)) {
                    this.skip('Insufficient permissions or no data for parameters');
                } else {
                    throw error;
                }
            }
        });
    });

    describe('GET /internal/silor/tickets/zip', function() {
        it('should get tickets as ZIP file', async function() {
            const params = {
                gameSessionId: 1,
                gameId: 49,
                dates: '2024-01-01'
            };

            try {
                const response = await client.get('/pago-loto/internal/silor/tickets/zip', params, {}, {
                    responseType: 'arraybuffer'
                });
                expect(response).to.exist;
                // Should return ZIP binary data
            } catch (error) {
                if (error.response && [403, 404].includes(error.response.status)) {
                    this.skip('Insufficient permissions or no data for parameters');
                } else {
                    throw error;
                }
            }
        });
    });

    describe('POST /internal/silor/tickets/export', function() {
        it('should export tickets', async function() {
            const params = {
                gameSessionId: 1,
                gameId: 49,
                dates: '2024-01-01'
            };

            try {
                const response = await client.post('/pago-loto/internal/silor/tickets/export', params);
                expect(response).to.exist;
                // Should return SilorExportResponseDTO
            } catch (error) {
                if (error.response && error.response.status === 403) {
                    this.skip('Insufficient permissions for internal endpoint');
                } else {
                    throw error;
                }
            }
        });
    });
});
