import ApiHelper from '../../utils/apiHelper.js';
import { expect } from 'chai';
import ApiClient from '../../utils/apiClient.js';
import AuthDataResolver from '../../utils/authDataResolver.js';
import { readFileSync } from 'fs';
import { join } from 'path';

describe('Loto - POST /tickets', function() {
    const schemaPath = join(process.cwd(), 'test/schema/loto/ticketResponse.json');
    const requestPath = join(process.cwd(), 'test/res/data/loto/createTicketRequest.json');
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

        // Ensure we have a gameId and sessionId from GET /games test
        if (!global.lotoGameId || !global.lotoSessionId) {
            const gamesResponse = await client.get('/pago-loto/games');
            const actualData = gamesResponse.data;
            if (actualData.games && actualData.games.length > 0) {
                global.lotoGameId = actualData.games[0].gameId;
                global.lotoSessionId = actualData.games[0].activeGameSessionId;
            }
        }
    });

    it('should create ticket with valid data', async function() {
        const baseRequest = JSON.parse(readFileSync(requestPath, 'utf8'));
        const request = {
            ...baseRequest,
            gameId: global.lotoGameId || baseRequest.gameId,
            sessionId: global.lotoSessionId || baseRequest.sessionId
        };

        const headers = {
            'X-FORWARDED-FOR': '86.124.87.65'
        };

        const response = await client.post('/pago-loto/tickets', request, false, headers);

        // The API may reject ticket creation outside the play window (time-based restriction)
        if (response.error === true && response.errorScreen?.screenType === 'popup') {
            console.log(`    [SKIP] Ticket creation blocked by time window: ${response.errorScreen.title}`);
            this.skip();
        }

        expect(response).to.have.property('error', false);
        expect(response).to.have.property('errorMsg', null);
        expect(response).to.have.property('data');

        const ticketData = response.data;
        expect(ticketData).to.exist;
        expect(ticketData).to.have.property('ticketId').that.is.a('number');
        expect(ticketData).to.have.property('gameId').that.is.a('number');
        expect(ticketData).to.have.property('price').that.is.a('number');
        expect(ticketData).to.have.property('ticketFee').that.is.a('number');
        expect(ticketData).to.have.property('gameSession');
        expect(ticketData.gameSession).to.have.property('gameSessionId').that.is.a('number');
        expect(ticketData.gameSession).to.have.property('playTime').that.is.a('string');
        expect(ticketData).to.have.property('combinations').that.is.an('array').and.is.not.empty;

        ticketData.combinations.forEach(combo => {
            expect(combo).to.have.property('ticketCombinationId').that.is.a('number');
            expect(combo).to.have.property('combinationTypeId').that.is.a('number');
            expect(combo).to.have.property('values').that.is.an('array').and.is.not.empty;
        });

        // Store ticketId for downstream tests
        global.lotoTicketId = ticketData.ticketId;

        // Validate against schema
        const schema = JSON.parse(readFileSync(schemaPath, 'utf8'));
        const validationResult = client.validateResponse(schema, ticketData);
        expect(validationResult).to.be.true;
    });

    it('should return error with invalid gameId', async function() {
        const request = {
            gameId: 99999,
            combinations: [
                {
                    combinationTypeId: 100,
                    numbers: [1, 7, 14, 21, 35, 42],
                    randomGenerated: false
                }
            ]
        };

        const headers = {
            'X-FORWARDED-FOR': '86.124.87.65'
        };

        try {
            const response = await client.post('/pago-loto/tickets', request, false, headers);
            // If API returns 200 with error body
            expect(response).to.have.property('error', true);
        } catch (error) {
            // API returns HTTP error (404)
            expect(error.response).to.exist;
            expect([400, 404, 422]).to.include(error.response.status);
        }
    });

    it('should return error with invalid combination numbers', async function() {
        const request = {
            gameId: global.lotoGameId || 49,
            combinations: [
                {
                    combinationTypeId: 100,
                    numbers: [1, 2, 3], // Too few numbers
                    randomGenerated: false
                }
            ]
        };

        const headers = {
            'X-FORWARDED-FOR': '86.124.87.65'
        };

        try {
            const response = await client.post('/pago-loto/tickets', request, false, headers);
            expect(response).to.have.property('error', true);
        } catch (error) {
            expect(error.response).to.exist;
            expect([400, 422]).to.include(error.response.status);
        }
    });

    it('should return error with duplicate numbers', async function() {
        const request = {
            gameId: global.lotoGameId || 49,
            combinations: [
                {
                    combinationTypeId: 100,
                    numbers: [1, 1, 1, 1, 1, 1], // Duplicate numbers
                    randomGenerated: false
                }
            ]
        };

        const headers = {
            'X-FORWARDED-FOR': '86.124.87.65'
        };

        try {
            const response = await client.post('/pago-loto/tickets', request, false, headers);
            expect(response).to.have.property('error', true);
        } catch (error) {
            expect(error.response).to.exist;
            expect([400, 422]).to.include(error.response.status);
        }
    });
});
