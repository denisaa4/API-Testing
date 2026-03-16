import ApiHelper from '../../utils/apiHelper.js';
import { expect } from 'chai';
import ApiClient from '../../utils/apiClient.js';
import AuthDataResolver from '../../utils/authDataResolver.js';
import { readFileSync } from 'fs';
import { join } from 'path';

describe('Loto - GET /tickets/{ticketId}', function() {
    const schemaPath = join(process.cwd(), 'test/schema/loto/ticketResponse.json');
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

    it('should get ticket by valid ticketId', async function() {
        if (!global.lotoTicketId) {
            this.skip('No ticketId available - run POST /tickets test first');
        }

        const response = await client.get(`/pago-loto/tickets/${global.lotoTicketId}`);

        expect(response).to.have.property('error', false);
        expect(response).to.have.property('data');

        const ticketData = response.data;
        expect(ticketData).to.exist;
        expect(ticketData).to.have.property('ticketId', global.lotoTicketId);
        expect(ticketData).to.have.property('gameId');
        expect(ticketData).to.have.property('combinations').that.is.an('array');
        expect(ticketData).to.have.property('gameSession');

        // Validate against schema
        const schema = JSON.parse(readFileSync(schemaPath, 'utf8'));
        const validationResult = client.validateResponse(schema, ticketData);
        expect(validationResult).to.be.true;
    });

    it('should return 404 for non-existent ticketId', async function() {
        const nonExistentId = 999999999;

        try {
            await client.get(`/pago-loto/tickets/${nonExistentId}`);
            expect.fail('Expected request to fail for non-existent ticketId');
        } catch (error) {
            expect(error.response).to.exist;
            expect(error.response.status).to.equal(404);
        }
    });

    it('should return error for invalid ticketId format', async function() {
        const invalidId = 'abc';

        try {
            await client.get(`/pago-loto/tickets/${invalidId}`);
            expect.fail('Expected request to fail for invalid ticketId format');
        } catch (error) {
            expect(error.response).to.exist;
            expect([400, 404]).to.include(error.response.status);
        }
    });
});
