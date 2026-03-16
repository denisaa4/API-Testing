import Mocha from 'mocha';
import { join } from 'path';
import { readFileSync, writeFileSync } from 'fs';
import yargs from 'yargs'; // Import yargs
import { hideBin } from 'yargs/helpers'; // Import hideBin for parsing arguments

// Parse command line arguments first
const argv = yargs(hideBin(process.argv))
    .option('group', {
        alias: 'g',
        description: 'Specify the test group to run (bills, rca, pago, ipay, payment, insurance, vignette, pos, ecommerce, uaa)',
        type: 'string',
        demandOption: false,
        choices: ['bills', 'rca', 'pago', 'ipay', 'payment', 'insurance', 'vignette', 'pos', 'ecommerce', 'uaa', 'loto', 'loto-internal', 'loto-all', 'esim', 'freemium', 'warmup'],
    })
    .option('env', {
        alias: 'e',
        description: 'Specify the environment to deploy (sdk.staging, pago.staging, etc.)',
        type: 'string',
        demandOption: false,
        choices: ['pago.staging', 'pago.prelive', 'sdk.staging_salt', 'sdk.prelive_salt'],
    })
    .option('deploy-only', {
        alias: 'd',
        description: 'Only deploy environment configuration without running tests',
        type: 'boolean',
        default: false,
    })
    .help()
    .alias('help', 'h')
    .argv;

// Create Mocha instance with dynamic report filename based on test group
const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
const mocha = new Mocha({
    timeout: 120000, // 2 minutes default timeout for browser automation tests
    reporter: 'mochawesome',
    reporterOptions: {
        reportDir: join(process.cwd(), 'reports'), // Use process.cwd() for the base directory
        reportFilename: `test-report-${argv.group || 'default'}-${timestamp}`,
        quiet: true,
        overwrite: false,
        html: true,
        json: true,
    },
});

function deployConfig(environment) {
    try {
        const configPath = join(process.cwd(), 'test', `config.${environment}.json`);
        const envPath = join(process.cwd(), 'test', '.env');

        console.log(`Loading configuration for environment: ${environment}`);

        const config = JSON.parse(readFileSync(configPath, 'utf8'));

        let envContent = `ENV_NAME=${environment}\n`;
        for (const [key, value] of Object.entries(config)) {
            envContent += `${key}="${value}"\n`;
        }

        writeFileSync(envPath, envContent);

        console.log(`✅ Successfully deployed ${environment} configuration to .env`);
        console.log(`Configuration loaded:`);
        console.log(`  HOST: ${config.HOST}`);
        console.log(`  APP_USER: ${config.APP_USER}`);
        console.log(`  PASSWORD: ${config.PASSWORD}`);
        console.log(`  APPID: ${config.APPID}`);

    } catch (error) {
        console.error(`❌ Failed to deploy configuration for ${environment}:`, error.message);
        process.exit(1);
    }
}

if (argv.env && argv.group !== 'warmup') {
    deployConfig(argv.env);
}

if (argv['deploy-only']) {
    if (!argv.env) {
        console.error('❌ --deploy-only requires --env parameter');
        process.exit(1);
    }
    console.log('✅ Environment deployment completed. Exiting without running tests.');
    process.exit(0);
}

if (!argv.group) {
    console.error('❌ --group parameter is required for test execution');
    process.exit(1);
}

const warmupTestFiles = [
    join(process.cwd(), 'test/src/warmup/healthCheck.test.js'),
];

const billsTestFiles = [
    join(process.cwd(), 'test/src/bills/providers/checkProvidersApisFlow.test.js'),
    join(process.cwd(), 'test/src/bills/accounts/checkAccountApisFlow.test.js'),
    join(process.cwd(), 'test/src/bills/accounts/checkAccountListAndSummary.test.js'),
    join(process.cwd(), 'test/src/bills/scan/checkScanApisFlow.test.js'),
    join(process.cwd(), 'test/src/bills/invoices/checkInvoiceApisFlow.test.js'),
    join(process.cwd(), 'test/src/bills/invoices/checkInvoiceDelete.test.js'),
    join(process.cwd(), 'test/src/bills/notifications/checkNotificationsApisFlow.test.js'),
    join(process.cwd(), 'test/src/bills/internal/checkInternalApisFlow.test.js'),
    join(process.cwd(), 'test/src/bills/spotlight/checkSpotlightApisFlow.test.js'),
    join(process.cwd(), 'test/src/bills/payments/checkPaymentsApisFlow.test.js'),
    join(process.cwd(), 'test/src/bills/user/checkUserDelete.test.js'),
];

const rcaTestFiles = [
    join(process.cwd(), 'test/src/rca/doRcaAuthRequest.test.js'),
    join(process.cwd(), 'test/src/rca/postUserAddresses.test.js'),
    join(process.cwd(), 'test/src/rca/getUserAddresses.test.js'),
    join(process.cwd(), 'test/src/rca/postSaveCar.test.js'),
    join(process.cwd(), 'test/src/rca/deleteCar.test.js'),
    join(process.cwd(), 'test/src/rca/checkRcaCarsApisFlow.test.js'),
    join(process.cwd(), 'test/src/rca/checkRcaStaticApisFlow.test.js'),
    join(process.cwd(), 'test/src/rca/checkRcaOffersApisFlow.test.js'),
];

const pagoAppTestFiles = [
    join(process.cwd(), 'test/src/pago/checkPagoAppAccountsValid.test.js'),
    join(process.cwd(), 'test/src/pago/getScanDetails.test.js'),
    join(process.cwd(), 'test/src/pago/payments/checkPaymentAccountsApisFlow.test.js'),
    join(process.cwd(), 'test/src/pago/cards/checkPagoCardsApisFlow.test.js'),
    join(process.cwd(), 'test/src/pago/transactions/checkTransactionsApisFlow.test.js'),
    join(process.cwd(), 'test/src/pago/transactions/checkFreemiumApisFlow.test.js'),
];

const ipayAppTestFiles = [
    join(process.cwd(), 'test/src/ipay/invoices/checkInvoicePaymentsWithExistingCard.test.js'),
    join(process.cwd(), 'test/src/ipay/invoices/checkInvoicePaymentsWithNewAddedCard.test.js'),
    join(process.cwd(), 'test/src/ipay/invoices/checkMultipleInvoicepaymentsWithNewAddedCard.test.js'),
    join(process.cwd(), 'test/src/ipay/invoices/checkMultipleInvoicePaymentsWithExistingCard.test.js'),
];

const paymentTestFiles = [
    join(process.cwd(), 'test/src/payment/authorization/checkAuthorizationApisFlow.test.js'),
    join(process.cwd(), 'test/src/payment/sale/checkSaleApisFlow.test.js'),
    join(process.cwd(), 'test/src/payment/cards/checkPaymentCardsApisFlow.test.js'),
    join(process.cwd(), 'test/src/payment/status/checkPaymentStatusApisFlow.test.js'),
    join(process.cwd(), 'test/src/payment/payments/checkPaymentsListApisFlow.test.js'),
];

const insuranceTestFiles = [
    join(process.cwd(), 'test/src/insurance/houses/checkHousesApisFlow.test.js'),
    join(process.cwd(), 'test/src/insurance/cessions/checkCessionsApisFlow.test.js'),
    join(process.cwd(), 'test/src/insurance/travel/checkTravelApisFlow.test.js'),
];

const vignetteTestFiles = [
    join(process.cwd(), 'test/src/vignette/checkVignetteApisFlow.test.js'),
];

const posTestFiles = [
    join(process.cwd(), 'test/src/pos/account/checkPosAccountApisFlow.test.js'),
    join(process.cwd(), 'test/src/pos/enrolment/checkPosEnrolmentApisFlow.test.js'),
    join(process.cwd(), 'test/src/pos/flows/checkPosFlowsApisFlow.test.js'),
];

const ecommerceTestFiles = [
    join(process.cwd(), 'test/src/ecommerce/checkEcommerceApisFlow.test.js'),
];

const uaaTestFiles = [
    join(process.cwd(), 'test/src/uaa/checkUaaApisFlow.test.js'),
];

const lotoTestFiles = [
    join(process.cwd(), 'test/src/loto/games/getGames.test.js'),
    join(process.cwd(), 'test/src/loto/player/playerValidation.test.js'),
    join(process.cwd(), 'test/src/loto/tickets/createTicket.test.js'),
    join(process.cwd(), 'test/src/loto/tickets/getTicket.test.js'),
    join(process.cwd(), 'test/src/loto/tickets/getTicketPdf.test.js'),
    join(process.cwd(), 'test/src/loto/profile/postProfile.test.js'),
    join(process.cwd(), 'test/src/loto/profile/getProfile.test.js'),
    join(process.cwd(), 'test/src/loto/persons/getPersons.test.js'),
    join(process.cwd(), 'test/src/loto/counties/getCounties.test.js'),
    join(process.cwd(), 'test/src/loto/payment/postPaymentUpdate.test.js'),
];

const lotoInternalTestFiles = [
    join(process.cwd(), 'test/src/loto/internal/periods/periods.test.js'),
    join(process.cwd(), 'test/src/loto/internal/silor/tickets.test.js'),
    join(process.cwd(), 'test/src/loto/internal/silor/results.test.js'),
    join(process.cwd(), 'test/src/loto/internal/playerRestrictions/restrictions.test.js'),
    join(process.cwd(), 'test/src/loto/internal/ticketAdmin/ticketAdmin.test.js'),
];

const esimTestFiles = [
    join(process.cwd(), 'test/src/esim/devices/checkDeviceCompatibility.test.js'),
    join(process.cwd(), 'test/src/esim/countries/getCountries.test.js'),
    join(process.cwd(), 'test/src/esim/packages/getPackages.test.js'),
    join(process.cwd(), 'test/src/esim/packages/getPackageDetails.test.js'),
    join(process.cwd(), 'test/src/esim/userPackages/getUserPackages.test.js'),
    join(process.cwd(), 'test/src/esim/userPackages/createUserPackage.test.js'),
    join(process.cwd(), 'test/src/esim/userPackages/getUserPackageDetails.test.js'),
    join(process.cwd(), 'test/src/esim/userPackages/getTopupPackages.test.js'),
    join(process.cwd(), 'test/src/esim/userPackages/purchaseTopup.test.js'),
    join(process.cwd(), 'test/src/esim/userPackages/getPackageInvoices.test.js'),
    join(process.cwd(), 'test/src/esim/userPackages/getInvoicePdf.test.js'),
];

const freemiumTestFiles = [
    join(process.cwd(), 'test/src/freemium/checkFreemiumApisFlow.test.js'),
];

let testFiles;
if (argv.group === 'warmup') {
    if (argv.env) {
        try {
            deployConfig(argv.env);
            console.log(`Configuration for environment '${argv.env}' deployed successfully for warmup tests.`);
        } catch (error) {
            console.error(`Failed to deploy configuration for environment '${argv.env}':`, error.message);
            process.exit(1);
        }
    } else {
        const fs = await import('fs');
        const envPath = join(process.cwd(), 'test', '.env');
        if (!fs.existsSync(envPath)) {
            console.error('Error: .env file not found. Please run a deploy command first (e.g., npm run deploy:stage_bcr) or specify --env parameter.');
            process.exit(1);
        }
    }
    testFiles = warmupTestFiles;
} else if (argv.group === 'bills') {
    testFiles = billsTestFiles;
} else if (argv.group === 'rca') {
    testFiles = rcaTestFiles;
} else if (argv.group === 'pago') {
    testFiles = pagoAppTestFiles;
} else if (argv.group === 'ipay') {
    testFiles = ipayAppTestFiles;
} else if (argv.group === 'payment') {
    testFiles = paymentTestFiles;
} else if (argv.group === 'insurance') {
    testFiles = insuranceTestFiles;
} else if (argv.group === 'vignette') {
    testFiles = vignetteTestFiles;
} else if (argv.group === 'pos') {
    testFiles = posTestFiles;
} else if (argv.group === 'ecommerce') {
    testFiles = ecommerceTestFiles;
} else if (argv.group === 'uaa') {
    testFiles = uaaTestFiles;
} else if (argv.group === 'loto') {
    testFiles = lotoTestFiles;
} else if (argv.group === 'loto-internal') {
    testFiles = lotoInternalTestFiles;
} else if (argv.group === 'loto-all') {
    testFiles = [...lotoTestFiles, ...lotoInternalTestFiles];
} else if (argv.group === 'esim') {
    testFiles = esimTestFiles;
} else if (argv.group === 'freemium') {
    testFiles = freemiumTestFiles;
}

testFiles.forEach(file => {
    mocha.addFile(file);
});

let passedTests = 0;
let totalTests = 0;

const runner = mocha.run(failures => {
    console.log(`${argv.group} suite run!`);
    if (failures) {
        console.error(`${failures} test(s) failed.`);
        process.exitCode = 1;
    } else {
        console.log('All tests passed!');
        process.exitCode = 0;
    }

    console.log(`\nTest Summary: ${passedTests}/${totalTests} tests passed`);
});

// Capture test execution details for log report
const testResults = {
    group: argv.group,
    environment: argv.env || 'not specified',
    startTime: new Date().toISOString(),
    tests: [],
    summary: {
        total: 0,
        passed: 0,
        failed: 0,
        skipped: 0
    }
};

runner.on('test', function(test) {
    testResults.tests.push({
        suite: test.parent.title,
        title: test.title,
        fullTitle: test.fullTitle(),
        status: 'running',
        duration: 0
    });
});

runner.on('pass', function(test) {
    const testRecord = testResults.tests.find(t => t.fullTitle === test.fullTitle());
    if (testRecord) {
        testRecord.status = 'passed';
        testRecord.duration = test.duration;
    }
    testResults.summary.passed++;
    testResults.summary.total++;
    passedTests++;
    totalTests++;
});

runner.on('fail', function(test, err) {
    const testRecord = testResults.tests.find(t => t.fullTitle === test.fullTitle());
    if (testRecord) {
        testRecord.status = 'failed';
        testRecord.duration = test.duration;
        testRecord.error = {
            message: err.message,
            stack: err.stack
        };
    }
    testResults.summary.failed++;
    testResults.summary.total++;
    totalTests++;
});

runner.on('pending', function(test) {
    const testRecord = testResults.tests.find(t => t.fullTitle === test.fullTitle());
    if (testRecord) {
        testRecord.status = 'skipped';
    }
    testResults.summary.skipped++;
    testResults.summary.total++;
});

runner.on('end', function() {
    testResults.endTime = new Date().toISOString();
    testResults.duration = runner.stats.duration;

    // Generate log report content
    let logContent = '='.repeat(80) + '\n';
    logContent += `TEST EXECUTION REPORT\n`;
    logContent += '='.repeat(80) + '\n\n';
    logContent += `Test Group: ${testResults.group}\n`;
    logContent += `Environment: ${testResults.environment}\n`;
    logContent += `Start Time: ${testResults.startTime}\n`;
    logContent += `End Time: ${testResults.endTime}\n`;
    logContent += `Total Duration: ${testResults.duration}ms\n\n`;

    logContent += '='.repeat(80) + '\n';
    logContent += 'SUMMARY\n';
    logContent += '='.repeat(80) + '\n';
    logContent += `Total Tests: ${testResults.summary.total}\n`;
    logContent += `✓ Passed: ${testResults.summary.passed}\n`;
    logContent += `✗ Failed: ${testResults.summary.failed}\n`;
    logContent += `○ Skipped: ${testResults.summary.skipped}\n\n`;

    // Group tests by suite
    const testsBySuite = {};
    testResults.tests.forEach(test => {
        if (!testsBySuite[test.suite]) {
            testsBySuite[test.suite] = [];
        }
        testsBySuite[test.suite].push(test);
    });

    logContent += '='.repeat(80) + '\n';
    logContent += 'TEST DETAILS\n';
    logContent += '='.repeat(80) + '\n\n';

    Object.keys(testsBySuite).forEach(suiteName => {
        logContent += `Suite: ${suiteName}\n`;
        logContent += '-'.repeat(80) + '\n';

        testsBySuite[suiteName].forEach(test => {
            const statusSymbol = test.status === 'passed' ? '✓' : test.status === 'failed' ? '✗' : '○';
            const statusText = test.status.toUpperCase().padEnd(10);
            logContent += `  [${statusSymbol}] ${statusText} ${test.title} (${test.duration}ms)\n`;

            if (test.error) {
                logContent += `      Error: ${test.error.message}\n`;
                logContent += `      ${test.error.stack.split('\n').slice(1, 3).join('\n      ')}\n`;
            }
        });
        logContent += '\n';
    });

    logContent += '='.repeat(80) + '\n';
    logContent += 'END OF REPORT\n';
    logContent += '='.repeat(80) + '\n';

    // Write log report to file
    const logPath = join(process.cwd(), 'reports', 'test-execution.log');
    try {
        writeFileSync(logPath, logContent);
        console.log(`\n📊 Test execution log report generated: ${logPath}`);
    } catch (error) {
        console.error(`⚠️  Failed to write log report: ${error.message}`);
    }
});
