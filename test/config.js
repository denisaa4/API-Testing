import { resolve } from 'path';
import dotenv from 'dotenv';

dotenv.config({ path: resolve(process.cwd(), 'test/.env') });

class Config {
    static getHost() {
        const host = process.env.HOST;
        if (!host) {
            throw new Error('HOST is not defined in the environment variables');
        }
        return host;
    }

    static getUser() {
        const user = process.env.APP_USER;
        if (!user) {
            throw new Error('APP_USER is not defined in the environment variables');
        }
        return user;
    }

    static getPassword() {
        const password = process.env.PASSWORD;
        if (!password) {
            throw new Error('PASSWORD is not defined in the environment variables');
        }
        return password;
    }

    static getAppId() {
        const appId = process.env.APPID;
        if (!appId) {
            throw new Error('APPID is not defined in the environment variables');
        }
        return appId;
    }

    static getAuthType() {
        return process.env.AUTH_TYPE || 'pago';
    }

    static getEnvName() {
        const envName = process.env.ENV_NAME;
        if (!envName) {
            throw new Error('ENV_NAME is not defined in the environment variables. Run a deploy command first (e.g., --env=pago.staging)');
        }
        return envName;
    }

    // Test data configuration - environment-specific values for test execution
    static getTestInvoiceId() {
        return process.env.TEST_INVOICE_ID || '';
    }

    static getTestPaymentId() {
        return process.env.TEST_PAYMENT_ID || '';
    }

    static getTestEntityId() {
        return process.env.TEST_ENTITY_ID || '';
    }

    static getTestCic() {
        return process.env.TEST_CIC || '';
    }

    // Check if test data is configured for the current environment
    static hasTestData(dataType) {
        switch (dataType) {
            case 'invoice':
                return !!process.env.TEST_INVOICE_ID;
            case 'payment':
                return !!process.env.TEST_PAYMENT_ID;
            case 'entity':
                return !!process.env.TEST_ENTITY_ID;
            case 'cic':
                return !!process.env.TEST_CIC;
            default:
                return false;
        }
    }
}

export default Config;
