import ApiHelper from '../../utils/apiHelper.js';
import { expect } from 'chai';
import ApiClient from '../../utils/apiClient.js';
import AuthDataResolver from '../../utils/authDataResolver.js';
import { readFileSync } from 'fs';
import { join } from 'path';

/**
 * Generates a valid Romanian CNP (Cod Numeric Personal).
 * Format: SAALLZZJJNNNC
 * S = sex/century, AA = birth year, LL = month, ZZ = day,
 * JJ = county code, NNN = sequence, C = check digit
 */
function generateCNP() {
    const weights = [2, 7, 9, 1, 4, 6, 3, 5, 8, 2, 7, 9];

    // S: sex digit (1 = male born 1900-1999)
    const sex = 1;

    // AA: random year 80-99
    const year = 80 + Math.floor(Math.random() * 20);

    // LL: random month 01-12
    const month = 1 + Math.floor(Math.random() * 12);

    // ZZ: random day 01-28 (safe for all months)
    const day = 1 + Math.floor(Math.random() * 28);

    // JJ: random county code 01-46
    const county = 1 + Math.floor(Math.random() * 46);

    // NNN: random sequence 001-999
    const sequence = 1 + Math.floor(Math.random() * 999);

    const partial = `${sex}${String(year).padStart(2, '0')}${String(month).padStart(2, '0')}${String(day).padStart(2, '0')}${String(county).padStart(2, '0')}${String(sequence).padStart(3, '0')}`;

    // Calculate check digit
    let sum = 0;
    for (let i = 0; i < 12; i++) {
        sum += parseInt(partial[i]) * weights[i];
    }
    let checkDigit = sum % 11;
    if (checkDigit === 10) checkDigit = 1;

    return partial + checkDigit;
}

describe('Loto - POST /profile', function() {
    const schemaPath = join(process.cwd(), 'test/schema/loto/profileResponse.json');
    const errorSchemaPath = join(process.cwd(), 'test/schema/loto/postProfileErrorResponse.json');
    const requestPath = join(process.cwd(), 'test/res/data/loto/profileRequest.json');
    let client;
    let generatedCNP;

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

        // Generate a unique CNP for this test run
        generatedCNP = generateCNP();
    });

    it('should create profile with valid data and generated CNP', async function() {
        const request = JSON.parse(readFileSync(requestPath, 'utf8'));
        delete request.uuid;
        request.cnp = generatedCNP;

        const response = await client.post('/pago-loto/profile', request);

        expect(response).to.have.property('error', false);
        expect(response).to.have.property('errorMsg', null);
        expect(response).to.have.property('data');

        const profileData = response.data;
        expect(profileData).to.exist;
        expect(profileData).to.have.property('uuid');
        // Store personUuid for GET /profile tests
        global.lotoPersonUuid = profileData.uuid;
        expect(profileData).to.have.property('firstName', request.firstName);
        expect(profileData).to.have.property('lastName', request.lastName);
        expect(profileData).to.have.property('cnp', generatedCNP);
        expect(profileData).to.have.property('address');
        expect(profileData.address).to.have.property('uuid');
        expect(profileData.address).to.have.property('addressName', request.address.addressName);
        expect(profileData.address).to.have.property('countyId', request.address.countyId);
        expect(profileData.address).to.have.property('cityId', request.address.cityId);
        expect(profileData.address).to.have.property('street', request.address.street);
        expect(profileData.address).to.have.property('streetNumber', request.address.streetNumber);

        // Validate against schema
        const schema = JSON.parse(readFileSync(schemaPath, 'utf8'));
        const validationResult = client.validateResponse(schema, profileData);
        expect(validationResult).to.be.true;
    });

    it('should return error when CNP is already registered', async function() {
        const request = JSON.parse(readFileSync(requestPath, 'utf8'));
        // Use a CNP already registered on a different Pago account
        delete request.uuid;
        request.cnp = '1851101151936';

        const response = await client.post('/pago-loto/profile', request);

        expect(response).to.have.property('error', true);
        expect(response).to.have.property('errorMsg').that.is.a('string');
        expect(response).to.have.property('errorScreen');
        expect(response.errorScreen).to.have.property('title');
        expect(response.errorScreen).to.have.property('message');
        expect(response.errorScreen).to.have.property('screenType', 'popup');
        expect(response.errorScreen).to.have.property('logoUrl');
        expect(response).to.have.property('data', null);

        // Validate against error schema
        const errorSchema = JSON.parse(readFileSync(errorSchemaPath, 'utf8'));
        const validationResult = client.validateResponse(errorSchema, response);
        expect(validationResult).to.be.true;
    });
});
