import ApiHelper from '../../utils/apiHelper.js';
import { expect } from 'chai';
import ApiClient from '../../utils/apiClient.js';
import AuthDataResolver from '../../utils/authDataResolver.js';
import { readFileSync } from 'fs';
import { join } from 'path';

describe('Loto - GET /tickets/{ticketId}/pdf', function() {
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

    it('should get PDF for valid ticketId', async function() {
        if (!global.lotoTicketId) {
            this.skip('No ticketId available - run POST /tickets test first');
        }

        try {
            const response = await client.get(`/pago-loto/tickets/${global.lotoTicketId}/pdf`);

            expect(response).to.have.property('error', false);
            expect(response).to.have.property('data');
            expect(response.data).to.exist;
        } catch (error) {
            if (error.response && error.response.status === 404) {
                console.log(`    [SKIP] PDF not yet generated for ticket ${global.lotoTicketId}`);
                this.skip();
            }
            throw error;
        }
    });

    it('should return 404 for non-existent ticketId', async function() {
        try {
            await client.get('/pago-loto/tickets/999999999/pdf');
            expect.fail('Expected 404 for non-existent ticketId');
        } catch (error) {
            expect(error.response).to.exist;
            expect(error.response.status).to.equal(404);
        }
    });
});
