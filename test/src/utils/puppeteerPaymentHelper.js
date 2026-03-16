import puppeteer from 'puppeteer';
import { expect } from 'chai';

/**
 * Handles 3DS authentication flow and payment confirmation
 * Note: The page should already be navigated to the 3DS authentication screen before calling this function
 * @param {Object} page - Puppeteer page object (should already be on the 3DS page)
 * @param {Object} client - ApiHelper instance for making API calls
 * @returns {Promise<void>} Completes when 3DS authentication is confirmed
 */
async function handle3DSAuthenticationFlow(page, client) {
    // Get all frames
    const frames = page.frames();
    console.log('Number of frames on page:', frames.length);

    let backrefUrl = null;
    let confirmButton = null;
    let targetFrame = null;

    try {
        // Find the frame that contains #mainContainer
        console.log('Searching for frame with #mainContainer...');
        for (let i = 0; i < frames.length; i++) {
            try {
                console.log(`Checking frame ${i}...`);
                const hasMainContainer = await frames[i].waitForSelector('#mainContainer', { timeout: 30000 });
                if (hasMainContainer) {
                    targetFrame = frames[i];
                    console.log(`#mainContainer found in frame ${i}!`);
                    break;
                }
            } catch (e) {
                console.log(`Frame ${i} does not contain #mainContainer`);
            }
        }

        if (!targetFrame) {
            console.log('Warning: #mainContainer not found in any frame, using main page');
            targetFrame = page;
        }

        // Wait a bit more for dynamic content
        await new Promise(resolve => setTimeout(resolve, 1000));

        // Search for button by text content in the correct frame
        console.log('Searching for confirmation button in target frame...');
        try {
            confirmButton = await targetFrame.evaluateHandle(() => {
                const buttons = Array.from(document.querySelectorAll('button'));
                return buttons.find(btn => btn.textContent.includes('Confirmare autentificare'));
            });

            const hasButton = await confirmButton.evaluate(btn => btn !== null && btn !== undefined);
            if (hasButton) {
                console.log('Confirmation button found!');
            } else {
                confirmButton = null;
                console.log('Confirmation button not found');
            }
        } catch (e) {
            console.log('Error searching for button:', e.message);
            confirmButton = null;
        }

        if (confirmButton) {
            console.log('Modal detected - clicking confirmation button...');

            // Click button and wait for all redirects to complete
            await confirmButton.click();
            console.log('Button clicked, waiting for redirects to complete...');

            // Wait for the final backref URL (contains 'authorization' or 'backref' or 'orderId')
            try {
                await page.waitForFunction(
                    () => {
                        const url = window.location.href;
                        return url.includes('authorization') ||
                               url.includes('backref') ||
                               url.includes('orderId') ||
                               url.includes('sdk') && url.includes('payments');
                    },
                    { timeout: 60000 }
                );
                console.log('Backref URL detected');
            } catch (waitError) {
                console.log('Timeout waiting for backref URL, checking current URL...');
            }

            backrefUrl = page.url();
            console.log('Final URL after redirects:', backrefUrl);
        } else {
            console.log('Button "Confirmare autentificare" not found');

            // If no button found, check if we're already at the backref URL
            backrefUrl = page.url();
        }
    } catch (modalError) {
        console.log('Error while searching for modal:', modalError.message);
        backrefUrl = page.url();
    }

    // Call the final URL (with backref) to confirm in Pago
    console.log('Calling backref URL with access token:', backrefUrl);
    const redirectResponse = await client.get(backrefUrl);

    // Check for API error in backref call
    if (redirectResponse && redirectResponse.error === true) {
        expect.fail(`Backref URL call failed - API returned error: ${redirectResponse.errorMsg || 'Unknown error'}`);
    }

    console.log('Backref response status:', redirectResponse.data.confirmation);
    expect(redirectResponse.data).to.have.property("confirmation", "Authorization was processed.");

    console.log('3DS authentication flow completed successfully');
}

/**
 * Fills in card payment form with provided details
 * @param {Object} page - Puppeteer page object
 * @param {Object} cardDetails - Card details object with pan, expiry, cvv
 */
async function fillCardPaymentForm(page, cardDetails) {
    console.log('Filling in card details...');

    // Wait for and fill pan_visible (card number)
    await page.waitForSelector('#pan_visible', { timeout: 10000 });
    await page.type('#pan_visible', cardDetails.pan);
    console.log('Card number filled');

    // Fill datefield (expiry date)
    await page.waitForSelector('#datefield', { timeout: 5000 });
    await page.type('#datefield', cardDetails.expiry);
    console.log('Expiry date filled');

    // Fill iCVC (CVV)
    await page.waitForSelector('#iCVC', { timeout: 5000 });
    await page.type('#iCVC', cardDetails.cvv);
    console.log('CVV filled');

    // Click payment button and wait for navigation
    await page.waitForSelector('#buttonPayment', { timeout: 5000 });
    console.log('Clicking payment button...');

    const currentUrl = page.url();

    // Click and wait for either navigation or URL change
    await Promise.all([
        page.click('#buttonPayment'),
        // Wait for navigation with a longer timeout for 3DS redirects
        page.waitForNavigation({ waitUntil: 'networkidle0', timeout: 30000 }).catch(() => {
            console.log('Navigation timeout - checking if page changed...');
        })
    ]);

    // Verify we're no longer on the same page
    const newUrl = page.url();
    if (newUrl === currentUrl) {
        // Check if we're still on payment page by looking for the payment button
        const stillOnPaymentPage = await page.$('#buttonPayment');
        if (stillOnPaymentPage) {
            // Try clicking again - button might not have been ready
            console.log('Still on payment page, attempting to click button again...');
            await page.waitForSelector('#buttonPayment', { visible: true, timeout: 5000 });
            await Promise.all([
                page.click('#buttonPayment'),
                page.waitForNavigation({ waitUntil: 'networkidle0', timeout: 30000 }).catch(() => {})
            ]);
        }
    }

    // Final check - ensure we navigated away from payment form
    const finalUrl = page.url();
    const paymentButtonStillExists = await page.$('#buttonPayment');
    if (paymentButtonStillExists && finalUrl === currentUrl) {
        console.log('Warning: Payment button click may not have triggered navigation');
        console.log('Current URL:', finalUrl);
        // Take a screenshot for debugging
        await page.screenshot({ path: 'payment-debug.png' });
        throw new Error('Payment form submission failed - still on payment page after clicking button');
    }

    console.log('Payment form submitted successfully, navigated to:', finalUrl);
}

export default { handle3DSAuthenticationFlow, fillCardPaymentForm };
