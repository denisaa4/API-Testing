import { readFileSync } from 'fs';
import { join } from 'path';
import ApiHelper from '../../utils/apiHelper.js';
import { expect } from 'chai';
import ApiClient from '../../utils/apiClient.js';
import AuthDataResolver from '../../utils/authDataResolver.js';
import JsonHelper from '../../utils/jsonHelper.js';
import puppeteer from 'puppeteer';
import PuppeteerPaymentHelper from '../../utils/puppeteerPaymentHelper.js';

let pagoApp
let client

// Define test cases - each file will run through the entire test suite
const testCases = [
    'entireInvoicePaymentWithMoneyWithNewCardRequest.json',
    'entireInvoicePaymentWithPointsWithNewCardRequest.json',
    'entireInvoicePaymentWithMoneyAndPointsWithNewCardRequest.json',
    'partialInvoicePaymentWithMoneyAndPointsWithNewCardRequest.json',
    'partialInvoicePaymentWithPointsWithNewCardRequest.json'
];

testCases.forEach(testCaseFile => {
    describe(`Check invoice payment - ${testCaseFile.replace('.json', '')}`, function () {
        it('should login and get token', async function () {
            pagoApp = new ApiClient(true);
            client = new ApiHelper(pagoApp);

            const authTokenRequest = AuthDataResolver.getAuthRequest('pago');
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
        it('should scan engie invoice by uri', async function () {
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

                global.scanInvoiceId = response.data.invoice.id;
                global.scannedInvoiceDueDate = response.data.invoice.dueDate;

            } catch (error) {
                console.error('Error scan engie invoice:', error.response?.data || error.message);
                throw error;
            }
        });
        it('should perform payment with new card', async function () {
            pagoApp = new ApiClient();
            client = new ApiHelper(pagoApp);

            const scanInvoiceRequestPath = join(process.cwd(), `test/res/data/pago/invoices/${testCaseFile}`);
            // const schemaPath = join(process.cwd(), 'test/schema/sdk/sdkCheckLimitsResponse.json');
            // const checkLimitsResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

            // Update JSON immutably (in-memory, no disk writes)
            let scanInvoicerequest = JsonHelper.updateJsonPropertyImmutable(scanInvoiceRequestPath, "payableEntities[0].id", global.scanInvoiceId);

            try {
                const response = await client.post(`${pagoApp.host}/sdk/payments/pago/v2/transactions`, scanInvoicerequest);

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
                const payableEntity = response.data.payableEntities.find(entity => entity.paymentScreen.screenType === "threeDSCardAuthorization");

                // Store the payable entity ID
                global.payableEntitiesId = payableEntity.id;
                console.log(`Payment created with pending entity ID: ${global.payableEntitiesId}`);

                // Extract contentUrl from paymentScreenUrl
                expect(payableEntity).to.have.property('paymentScreen');
                expect(payableEntity.paymentScreen).to.have.property('contentUrl');

                const contentUrl = payableEntity.paymentScreen.contentUrl;
                console.log(`Payment screen URL: ${contentUrl}`);

                // Use Puppeteer to fill in the card payment form and handle 3DS authentication
                const browser = await puppeteer.launch({
                    headless: true, // Set to true for headless mode
                    args: ['--no-sandbox', '--disable-setuid-sandbox']
                });

                try {
                    const page = await browser.newPage();

                    console.log('Navigating to payment screen...');
                    await page.goto(contentUrl, {
                        waitUntil: 'networkidle2',
                        timeout: 30000
                    });

                    // Fill card payment form
                    await PuppeteerPaymentHelper.fillCardPaymentForm(page, {
                        pan: '4140 4970 4148 7910',
                        expiry: '09/29',
                        cvv: '051'
                    });

                    // Handle 3DS authentication flow (page is already on 3DS screen after form submission)
                    await PuppeteerPaymentHelper.handle3DSAuthenticationFlow(
                        page,
                        client,
                    );

                    await browser.close();

                } catch (puppeteerError) {
                    await browser.close();
                    console.error('Puppeteer error while processing payment:', puppeteerError);
                    throw puppeteerError;
                }

            } catch (error) {
                console.error('Error performing payment with new card:', error.response?.data || error.message);
                throw error;
            }
        });
        it('should check payment status', async function () {
            this.timeout(120000);
            pagoApp = new ApiClient();
            client = new ApiHelper(pagoApp);

            await new Promise(resolve => setTimeout(resolve, 3000));

            const checkPaymentRequestPath = join(process.cwd(), 'test/res/data/pago/invoices/checkPaymentStatusRequest.json');
            // const schemaPath = join(process.cwd(), 'test/schema/sdk/sdkCheckLimitsResponse.json');
            // const checkLimitsResponseSchema = JSON.parse(readFileSync(schemaPath, 'utf8'));

            // Update JSON immutably (in-memory, no disk writes)
            let checkPaymentRequest = JsonHelper.updateJsonPropertyImmutable(checkPaymentRequestPath, "[0].id", global.scanInvoiceId);

            try {
                // Retry logic: poll every 3 seconds for max 10 attempts to ensure payment reaches terminal status
                console.log('Checking payment status with retry logic...');

                let statusResponse;
                let isTerminal = false;
                const maxRetries = 10;
                const retryDelay = 3000; // 3 seconds

                for (let attempt = 1; attempt <= maxRetries; attempt++) {
                    console.log(`Attempt ${attempt}/${maxRetries}: Checking payment status...`);

                    statusResponse = await client.post(`${pagoApp.host}/sdk/payments/pago/v2/transactions/invoice/status`, checkPaymentRequest);

                    // Check for API error in polling loop
                    if (statusResponse.error === true) {
                        expect.fail(`Payment status polling failed - API returned error: ${statusResponse.errorMsg || 'Unknown error'}`);
                    }

                    expect(statusResponse).to.be.an('object');
                    expect(statusResponse).to.have.property('data');
                    expect(statusResponse.data).to.have.property('payableEntities');
                    expect(statusResponse.data.payableEntities).to.be.an('array');
                    expect(statusResponse.data.payableEntities).to.have.length.greaterThan(0, 'PayableEntities list should not be empty');

                    const currentStatus = statusResponse.data.payableEntities[0].status;
                    console.log(`Current status: ${currentStatus}`);

                    // Check if payment reached terminal status
                    if (currentStatus === 'finalized' || currentStatus === 'rejected') {
                        console.log('Payment reached terminal status');
                        isTerminal = true;
                        break;
                    }

                    if (attempt < maxRetries) {
                        console.log(`Waiting ${retryDelay / 1000} seconds before next attempt...`);
                        await new Promise(resolve => setTimeout(resolve, retryDelay));
                    }
                }

                if (!isTerminal) {
                    console.log(`Warning: Payment did not reach terminal status after ${maxRetries} attempts`);
                }

                // Log full server response
                console.log('Full server response:', JSON.stringify(statusResponse, null, 2));

                // Assert final payment status
                const finalStatus = statusResponse.data.payableEntities[0].status;
                console.log(`Final payment status: ${finalStatus}`);
                expect(finalStatus).to.be.oneOf(['finalized', 'rejected']);

            } catch (error) {
                console.error('Error getting correct status:', error.response?.data || error.message);
                throw error;
            }
        });
    });
});
