import ApiHelper from '../../utils/apiHelper.js';
import { expect } from 'chai';
import ApiClient from '../../utils/apiClient.js';
import AuthDataResolver from '../../utils/authDataResolver.js';
import { readFileSync } from 'fs';
import { join } from 'path';

describe('Loto - GET /games', function() {
    const schemaPath = join(process.cwd(), 'test/schema/loto/gamesResponse.json');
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

    it('should get games list with valid structure', async function() {
        const response = await client.get('/pago-loto/games');

        expect(response).to.have.property('error', false);
        expect(response).to.have.property('data');

        const gamesData = response.data;

        // Validate top-level fields
        expect(gamesData).to.have.property('games').that.is.an('array').and.is.not.empty;
        expect(gamesData).to.have.property('totalReports').that.is.a('number');
        expect(gamesData).to.have.property('nextPlayTime').that.is.a('string');

        // Validate game structure
        const firstGame = gamesData.games[0];
        expect(firstGame).to.have.property('gameId').that.is.a('number');
        expect(firstGame).to.have.property('name').that.is.a('string');
        expect(firstGame).to.have.property('activeGameSessionId').that.is.a('number');
        expect(firstGame).to.have.property('logoUrl').that.is.a('string');
        expect(firstGame).to.have.property('reportValue').that.is.a('number');
        expect(firstGame).to.have.property('nextPlay').that.is.a('string');
        expect(firstGame).to.have.property('availableCombinations').that.is.an('array').and.is.not.empty;

        // Validate combination structure
        const firstCombo = firstGame.availableCombinations[0];
        expect(firstCombo).to.have.property('combinationTypeId').that.is.a('number');
        expect(firstCombo).to.have.property('name').that.is.a('string');
        expect(firstCombo).to.have.property('gameId').that.is.a('number');
        expect(firstCombo).to.have.property('basePrice').that.is.a('number');
        expect(firstCombo).to.have.property('combinationPools').that.is.an('array');

        // Validate combinationPool structure if pools exist (Noroc has no pools)
        if (firstCombo.combinationPools.length > 0) {
            const pool = firstCombo.combinationPools[0];
            expect(pool).to.have.property('startNumber').that.is.a('number');
            expect(pool).to.have.property('endNumber').that.is.a('number');
            expect(pool).to.have.property('minPlayNumbers').that.is.a('number');
            expect(pool).to.have.property('maxPlayNumbers').that.is.a('number');
        }

        // Store gameId and sessionId for downstream tests
        global.lotoGameId = firstGame.gameId;
        global.lotoSessionId = firstGame.activeGameSessionId;

        // Validate against schema
        const schema = JSON.parse(readFileSync(schemaPath, 'utf8'));
        const validationResult = client.validateResponse(schema, gamesData);
        expect(validationResult).to.be.true;
    });
});
