import Config from "../../config.js";
import axios from 'axios';

class ApiClient {
    constructor(useAuth = false) {
        this.host = Config.getHost();
        const username = Config.getUser();
        const password = Config.getPassword();

        // Detect service type from AUTH_TYPE config (falls back to 'pago')
        this.isPagoApp = Config.getAuthType() !== 'sdk';

        this.headers = {
            'Content-Type': 'application/json',
            'Accept-Encoding': 'gzip, deflate, br'
        };

        if (useAuth) {
            const basicAuth = Buffer.from(`${username}:${password}`).toString('base64');
            this.headers['Authorization'] = `Basic ${basicAuth}`;
        } else {
            this.headers['Appid'] = Config.getAppId();
        }

        this.client = axios.create({
            baseURL: this.host,
            headers: this.headers
        });

        // Add token interceptor for authenticated requests
        if (!useAuth) {
            this.client.interceptors.request.use((config) => {
                if (global.accessToken) {
                    if (this.isPagoApp) {
                        // Pago App uses Bearer token
                        config.headers['Authorization'] = `Bearer ${global.accessToken}`;
                    } else {
                        // SDK uses X-Pago-Authorization header
                        config.headers['X-Pago-Authorization'] = global.accessToken;
                    }
                }
                return config;
            });
        }
    }

    getClient() {
        return this.client;
    }
}

export default ApiClient;
