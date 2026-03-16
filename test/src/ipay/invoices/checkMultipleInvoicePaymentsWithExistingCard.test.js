import { readFileSync } from 'fs';
import { join } from 'path';
import ApiHelper from '../../utils/apiHelper.js';
import { expect } from 'chai';
import ApiClient from '../../utils/apiClient.js';
import  JsonHelper  from '../../utils/jsonHelper.js';
import puppeteer from 'puppeteer';
import PuppeteerPaymentHelper from '../../utils/puppeteerPaymentHelper.js';

let pagoApp
let client

// Define test cases - each file will run through the entire test suite
const testCases = [
    'entireMultipleInvoicePaymentWithMoneyAndPointsWithExistingCardRequest.json',
    'entireMultipleInvoicePaymentWithMoneyWithExistingCardRequest.json',
    'entireMultipleInvoicePaymentWithPointsWithExistingCardRequest.json'
];

// Run the test suite for each test case
testCases.forEach(testCaseFile => {
    describe(`Check multiple invoice payment - ${testCaseFile.replace('.json', '')}`, function() {
    it('should login and get token', async function() {
        pagoApp = new ApiClient(true);
        client = new ApiHelper(pagoApp);

        const authTokenRequestPath = join(process.cwd(), 'test/res/data/pago/authIpay3PagoAppRequest.json');
        const authTokenRequest = JSON.parse(readFileSync(authTokenRequestPath, 'utf8'));
        const schemaPath = join(process.cwd(), 'test/schema/sdk/sdkAuthResponse.json');
        const authResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.post(`${pagoApp.host}/authentication/uaa/oauth/token`, authTokenRequest, true);

            // Check for API error response
            if (response.error === true) {
                expect.fail(`Authentication failed - API returned error: ${response.errorMsg || 'Unknown error'}`);
            }

            expect(response).to.have.property('access_token');
            global.accessToken = response.access_token;
           
           // const validationResult = client.validateResponse(authResponseSchema, response);
          //  expect(validationResult).to.be.true;

        } catch (error) {
            console.error('Error during authentication:', error.response?.data || error.message);
            throw error;
        }
    });
    it('should scan engie invoice by uri', async function() {
        pagoApp = new ApiClient();
        client = new ApiHelper(pagoApp);
    
        const scanInvoiceRequestPath = join(process.cwd(), 'test/res/data/pago/scanEngieByUriRequest.json');
        const scanInvoicerequest = JSON.parse(readFileSync(scanInvoiceRequestPath, 'utf8'));

        const schemaPath = join(process.cwd(), 'test/schema/pago/scanByUriResponseSchema.json');
        const scanInvoiceResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.post(`${pagoApp.host}/sdk/bills/invoices/engie.crawler`, scanInvoicerequest);

            // Check for API error response
            expect(response).to.be.an('object');
            if (response.error === true) {
                expect.fail(`Scan invoice failed - API returned error: ${response.errorMsg || 'Unknown error'}`);
            }
            expect(response).to.have.property('error', false);

            const validationResult = client.validateResponse(scanInvoiceResponseSchema, response);
            expect(validationResult).to.be.true;

            global.scanEngieInvoiceId = response.data.invoice.id;
            global.scannedInvoiceDueDate = response.data.invoice.dueDate;

        } catch (error) {
            console.error('Error scan engie invoice:', error.response?.data || error.message);
            throw error;
        }
    });
    it('should scan hidroelectrica invoice by uri', async function() {
        pagoApp = new ApiClient();
        client = new ApiHelper(pagoApp);
    
        const scanInvoiceRequestPath = join(process.cwd(), 'test/res/data/pago/scanHidroelectricaByUriRequest.json');
        const scanInvoicerequest = JSON.parse(readFileSync(scanInvoiceRequestPath, 'utf8'));

        const schemaPath = join(process.cwd(), 'test/schema/pago/scanByUriResponseSchema.json');
        const scanInvoiceResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.post(`${pagoApp.host}/sdk/bills/invoices/hidroelectrica.crawler`, scanInvoicerequest);

            // Check for API error response
            expect(response).to.be.an('object');
            if (response.error === true) {
                expect.fail(`Scan invoice failed - API returned error: ${response.errorMsg || 'Unknown error'}`);
            }
            expect(response).to.have.property('error', false);

            const validationResult = client.validateResponse(scanInvoiceResponseSchema, response);
            expect(validationResult).to.be.true;

            global.scanInvoiceHidroelectricaId = response.data.invoice.id;
            global.scannedInvoiceDueDate = response.data.invoice.dueDate;

        } catch (error) {
            console.error('Error scan engie invoice:', error.response?.data || error.message);
            throw error;
        }
    });
    it('should get user cards list', async function() {
        pagoApp = new ApiClient();
        client = new ApiHelper(pagoApp);

       // const schemaPath = join(process.cwd(), 'test/schema/sdk/sdkCheckLimitsResponse.json');
       // const checkLimitsResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        try {
            const response = await client.get(`${pagoApp.host}/payment/cards`);

            // Check for API error response (if it's an object with error property)
            if (response && typeof response === 'object' && !Array.isArray(response) && response.error === true) {
                expect.fail(`Get cards list failed - API returned error: ${response.errorMsg || 'Unknown error'}`);
            }

            // Assert response is an array
            expect(response).to.be.an('array');

            // Assert the list is not empty
            expect(response).to.have.length.greaterThan(0, 'Cards list should not be empty');

            // Find default card
            const defaultCard = response.find(card => card.defaultCard === true);

            // Assert a default card exists
            expect(defaultCard).to.exist;
            expect(defaultCard).to.have.property('id');

            // Store the card ID
            global.cardId = defaultCard.id;
            console.log(`Found default card with ID: ${global.cardId}`);

        } catch (error) {
           console.error('Error get user cards list:', error.response?.data || error.message);
            throw error;
        }
    });
    it('should perform payment with existing card', async function() {
        pagoApp = new ApiClient();
        client = new ApiHelper(pagoApp);


        const scanInvoiceRequestPath = join(process.cwd(), `test/res/data/pago/invoices/${testCaseFile}`);
       // const schemaPath = join(process.cwd(), 'test/schema/sdk/sdkCheckLimitsResponse.json');
       // const checkLimitsResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        // Update JSON immutably (in-memory, no disk writes)
        let scanInvoiceObjRequest = JsonHelper.updateJsonPropertyImmutable(scanInvoiceRequestPath, "cardId", global.cardId);
        scanInvoiceObjRequest = JsonHelper.updateObjectPropertyImmutable(scanInvoiceObjRequest, "payableEntities[0].id", global.scanEngieInvoiceId);
        scanInvoiceObjRequest = JsonHelper.updateObjectPropertyImmutable(scanInvoiceObjRequest, "payableEntities[1].id", global.scanInvoiceHidroelectricaId);

        try {
            const response = await client.post(`${pagoApp.host}/sdk/payments/pago/v2/transactions`, scanInvoiceObjRequest);

            // Check for API error response
            expect(response).to.be.an('object');
            if (response.error === true) {
                expect.fail(`Payment transaction failed - API returned error: ${response.errorMsg || 'Unknown error'}`);
            }
            expect(response).to.have.property('data');
            expect(response.data).to.have.property('payableEntities');

            // Assert payableEntities is an array and not empty
            expect(response.data.payableEntities).to.be.an('array');
            expect(response.data.payableEntities).to.have.length.greaterThan(0, 'PayableEntities list should not be empty');

            // Find pending payment entity
            const payableEntity = response.data.payableEntities.find(entity => entity.status === "pending");

            // Assert a pending entity exists
            expect(payableEntity).to.exist;
            expect(payableEntity).to.have.property('id');
            expect(payableEntity).to.have.property('status', 'pending');

            // Store the payable entity ID
            global.payableEntitiesId = payableEntity.id;
            console.log(`Payment created with pending entity ID: ${global.payableEntitiesId}`);

        } catch (error) {
            console.error('Error performing payment with existing card:', error.response?.data || error.message);
            throw error;
        }
    });
    it('should check payment status', async function() {
        pagoApp = new ApiClient();
        client = new ApiHelper(pagoApp);

        const checkPaymentRequestPath = join(process.cwd(), 'test/res/data/pago/invoices/checkMultiplePaymentStatusRequest.json');
       // const schemaPath = join(process.cwd(), 'test/schema/sdk/sdkCheckLimitsResponse.json');
       // const checkLimitsResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

        // Update JSON immutably (in-memory, no disk writes)
        let checkPaymentRequest = JsonHelper.updateJsonPropertyImmutable(checkPaymentRequestPath, "[0].id", global.scanInvoiceHidroelectricaId);
        checkPaymentRequest = JsonHelper.updateObjectPropertyImmutable(checkPaymentRequest, "[1].id", global.scanEngieInvoiceId);


        try {
            const response = await client.post(`${pagoApp.host}/sdk/payments/pago/v2/transactions/invoice/status`, checkPaymentRequest);

            // Check for API error response
            expect(response).to.be.an('object');
            if (response.error === true) {
                expect.fail(`Payment status check failed - API returned error: ${response.errorMsg || 'Unknown error'}`);
            }
            expect(response).to.have.property('data');
            expect(response.data).to.have.property('payableEntities');

            // Assert payableEntities is an array and not empty
            expect(response.data.payableEntities).to.be.an('array');
            expect(response.data.payableEntities).to.have.length.greaterThan(0, 'PayableEntities list should not be empty');

            // Find entity with payment screen contentUrl
            const payableEntity = response.data.payableEntities.find(
                entity => entity.paymentScreen && entity.paymentScreen.contentUrl && entity.paymentScreen.contentUrl.trim() !== ""
            );

            // Assert payment entity with contentUrl exists
            expect(payableEntity).to.have.property('paymentScreen');
            expect(payableEntity.paymentScreen).to.have.property('contentUrl');
            expect(payableEntity.paymentScreen.contentUrl.trim()).to.not.be.empty;

            console.log(`Found payment screen URL for entity ${payableEntity.id}`);

            if (payableEntity) {
                    // Use Puppeteer for 3DS authentication
                    const browser = await puppeteer.launch({
                        headless: true,
                        args: ['--no-sandbox', '--disable-setuid-sandbox']
                    });

                    try {
                        const page = await browser.newPage();

                        // Navigate to 3DS authentication page
                        console.log('Opening URL in browser:', payableEntity.paymentScreen.contentUrl);
                        await page.goto(payableEntity.paymentScreen.contentUrl, {
                            waitUntil: 'networkidle2',
                            timeout: 30000
                        });

                        // Handle 3DS authentication flow using helper
                        await PuppeteerPaymentHelper.handle3DSAuthenticationFlow(
                            page,
                            client,
                        );

                        await browser.close();

                        // Retry logic: poll every 3 seconds for max 10 attempts to ensure payment reaches terminal status
                        console.log('Checking payment status with retry logic...');

                        let statusResponse;
                        let allTerminal = false;
                        const maxRetries = 10;
                        const retryDelay = 3000; // 3 seconds

                        for (let attempt = 1; attempt <= maxRetries; attempt++) {
                            console.log(`Attempt ${attempt}/${maxRetries}: Checking payment status...`);

                            statusResponse = await client.post(`${pagoApp.host}/sdk/payments/pago/v2/transactions/invoice/status`, checkPaymentRequest);

                            // Check for API error in polling loop
                            if (statusResponse.error === true) {
                                expect.fail(`Payment status polling failed - API returned error: ${statusResponse.errorMsg || 'Unknown error'}`);
                            }

                            if (statusResponse.data && statusResponse.data.payableEntities) {
                                const entities = statusResponse.data.payableEntities;

                                // Check if all entities have reached terminal status
                                allTerminal = entities.every(entity =>
                                    entity.status === 'finalized' || entity.status === 'rejected'
                                );

                                // Log current status of each entity
                                entities.forEach((entity, index) => {
                                    console.log(`Entity ${index + 1} status: ${entity.status}`);
                                });

                                if (allTerminal) {
                                    console.log('All payments reached terminal status');
                                    break;
                                }
                            }

                            if (attempt < maxRetries) {
                                console.log(`Waiting ${retryDelay / 1000} seconds before next attempt...`);
                                await new Promise(resolve => setTimeout(resolve, retryDelay));
                            }
                        }

                        if (!allTerminal) {
                            console.log(`Warning: Not all payments reached terminal status after ${maxRetries} attempts`);
                        }

                        // Log full server response
                        console.log('Full server response:', JSON.stringify(statusResponse, null, 2));

                        // Assert final payment status for all entities
                        const finalStatus1 = statusResponse.data.payableEntities[0].status;
                        console.log(`Final status Entity 1: ${finalStatus1}`);
                        expect(finalStatus1).to.be.oneOf(['finalized', 'rejected']);

                        const finalStatus2 = statusResponse.data.payableEntities[1].status;
                        console.log(`Final status Entity 2: ${finalStatus2}`);
                        expect(finalStatus2).to.be.oneOf(['finalized', 'rejected']);

                    } catch (puppeteerError) {
                        await browser.close();
                        console.error('Puppeteer error:', puppeteerError);
                        throw puppeteerError;
                    }
                }

        } catch (error) {
           console.error('Error getting correct status:', error.response?.data || error.message);
            throw error;
        }
    });
    });
});
