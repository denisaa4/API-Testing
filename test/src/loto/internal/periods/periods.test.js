import ApiHelper from '../../../utils/apiHelper.js';
import { expect } from 'chai';
import ApiClient from '../../../utils/apiClient.js';
import AuthDataResolver from '../../../utils/authDataResolver.js';
import { readFileSync } from 'fs';
import { join } from 'path';

describe('Loto Internal - Periods', function() {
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

    describe('GET /internal/periods/files', function() {
        it('should get list of period files', async function() {
            const response = await client.get('/pago-loto/internal/periods/files');

            expect(response).to.exist;
            // Response should be a Map-like object with file list
            expect(response).to.be.an('object');
        });
    });

    describe('GET /internal/periods/files/{fileName}', function() {
        it('should get periods from specific file', async function() {
            // First get file list
            const filesResponse = await client.get('/pago-loto/internal/periods/files');

            if (filesResponse && Object.keys(filesResponse).length > 0) {
                const fileName = Object.keys(filesResponse)[0];
                const response = await client.get(`/pago-loto/internal/periods/files/${fileName}`);

                expect(response).to.exist;
                expect(response).to.be.an('object');
            } else {
                this.skip('No period files available');
            }
        });

        it('should return error for invalid fileName', async function() {
            const invalidFileName = 'nonexistent-file.json';

            try {
                await client.get(`/pago-loto/internal/periods/files/${invalidFileName}`);
                expect.fail('Expected request to fail for invalid fileName');
            } catch (error) {
                expect(error.response).to.exist;
                expect([400, 404]).to.include(error.response.status);
            }
        });
    });

    describe('POST /internal/periods/', function() {
        it('should sync period status', async function() {
            try {
                const response = await client.post('/pago-loto/internal/periods/');

                expect(response).to.exist;
                // Response should contain sync status
            } catch (error) {
                // May require special permissions
                if (error.response && error.response.status === 403) {
                    this.skip('Insufficient permissions for internal endpoint');
                } else {
                    throw error;
                }
            }
        });
    });
});
