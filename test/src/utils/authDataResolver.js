import { readFileSync } from 'fs';
import { join } from 'path';
import Config from '../../config.js';

class AuthDataResolver {
    /**
     * Loads the environment-specific auth request JSON for a given domain.
     * Reads ENV_NAME from Config (e.g. "pago.staging", "sdk.prelive_salt")
     * and resolves: test/res/data/{domain}/auth/{envName}.json
     */
    static getAuthRequest(domain) {
        const envName = Config.getEnvName();
        const authPath = join(process.cwd(), 'test', 'res', 'data', domain, 'auth', `${envName}.json`);
        return JSON.parse(readFileSync(authPath, 'utf8'));
    }
}

export default AuthDataResolver;
