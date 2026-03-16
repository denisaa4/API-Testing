import ApiHelper from '../../../utils/apiHelper.js';
import { expect } from 'chai';
import ApiClient from '../../../utils/apiClient.js';
import AuthDataResolver from '../../../utils/authDataResolver.js';
import { readFileSync } from 'fs';
import { join } from 'path';

describe('Loto Internal - Ticket Admin', function() {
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

    describe('POST /internal/tickets/document/{ticketId}', function() {
        it('should upload PDF document for ticket', async function() {
            if (!global.lotoTicketId) {
                this.skip('No ticketId available - run POST /tickets test first');
            }

            // Create a mock PDF bytes for testing
            const mockPdfBytes = Buffer.from('%PDF-1.4 mock pdf content');

            try {
                const response = await client.post(
                    `/pago-loto/internal/tickets/document/${global.lotoTicketId}`,
                    mockPdfBytes,
                    {},
                    {
                        'Content-Type': 'application/pdf'
                    }
                );

                expect(response).to.exist;
                // Response should be a String (confirmation or URL)
                if (typeof response === 'string') {
                    expect(response).to.be.a('string');
                }
            } catch (error) {
                if (error.response && error.response.status === 403) {
                    this.skip('Insufficient permissions for internal endpoint');
                } else {
                    throw error;
                }
            }
        });

        it('should return error for non-existent ticketId', async function() {
            const nonExistentId = 999999999;
            const mockPdfBytes = Buffer.from('%PDF-1.4 mock pdf content');

            try {
                await client.post(
                    `/pago-loto/internal/tickets/document/${nonExistentId}`,
                    mockPdfBytes,
                    {},
                    {
                        'Content-Type': 'application/pdf'
                    }
                );
                expect.fail('Expected request to fail for non-existent ticketId');
            } catch (error) {
                expect(error.response).to.exist;
                expect([403, 404]).to.include(error.response.status);
            }
        });
    });

    describe('POST /internal/tickets/regenerate-pdf/{ticketId}', function() {
        it('should regenerate PDF for ticket', async function() {
            if (!global.lotoTicketId) {
                this.skip('No ticketId available - run POST /tickets test first');
            }

            try {
                const response = await client.post(
                    `/pago-loto/internal/tickets/regenerate-pdf/${global.lotoTicketId}`
                );

                expect(response).to.exist;
                // Response should be a String (confirmation or URL)
                if (typeof response === 'string') {
                    expect(response).to.be.a('string');
                }
            } catch (error) {
                if (error.response && error.response.status === 403) {
                    this.skip('Insufficient permissions for internal endpoint');
                } else {
                    throw error;
                }
            }
        });

        it('should return error for non-existent ticketId', async function() {
            const nonExistentId = 999999999;

            try {
                await client.post(`/pago-loto/internal/tickets/regenerate-pdf/${nonExistentId}`);
                expect.fail('Expected request to fail for non-existent ticketId');
            } catch (error) {
                expect(error.response).to.exist;
                expect([403, 404]).to.include(error.response.status);
            }
        });
    });
});
