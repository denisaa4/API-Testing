import { stringify } from 'querystring';
import Ajv from 'ajv'; // Import Ajv for JSON schema validation

class ApiHelper {
    constructor(clientInstance) {
        if (!clientInstance || typeof clientInstance.getClient !== 'function') {
            throw new Error('A valid client instance with a getClient method is required.');
        }
        this.client = clientInstance.getClient();
        this.headers = { };
        this.ajv = new Ajv();
    }

    validateResponse(schema, data) {
        try {
            const validate = this.ajv.compile(schema); 
            const isValid = validate(data); 
            if (!isValid) {
                console.error('Validation errors:', validate.errors);
                validate.errors.forEach(error => {
                    console.log(`Property: ${error.instancePath}, Message: ${error.message}`);
                });
                return validate.errors;
            }
            return true; 
        } catch (error) {
            console.error('Schema compilation error:', error);
            return false; 
        }
    }

    async get(url, params = {}, headers = {}) {
        try {
            const config = { params };
            if (Object.keys(headers).length > 0) {
                config.headers = { ...this.headers, ...headers };
            }
            const response = await this.client.get(url, config);
            if (response.status >= 200 && response.status < 300) {
                return response.data;
            } else {
                throw new Error(`Request failed with status code ${response.status}`);
            }
        } catch (error) {
            this.handleError(error);
        }
    }

    async post(url, data, isFormUrlEncoded = false, customHeaders = {}) {
        try {
            let headers = { ...this.headers, ...customHeaders };

            if (isFormUrlEncoded) {
                data = stringify(data);
                headers['Content-Type'] = 'application/x-www-form-urlencoded'; // Set Content-Type dynamically
            }

            const response = await this.client.post(url, data, { headers }); // Pass headers dynamically
            if (response.status >= 200 && response.status < 300) {
                return response.data;
            } else {
                throw new Error(`Request failed with status code ${response.status}`);
            }
        } catch (error) {
            this.handleError(error);
        }
    }

    async put(url, data) {
        try {
            const response = await this.client.put(url, data);
            if (response.status >= 200 && response.status < 300) {
                return response.data;
            } else {
                throw new Error(`Request failed with status code ${response.status}`);
            }
        } catch (error) {
            this.handleError(error);
        }
    }

    async patch(url, data) {
        try {
            const response = await this.client.patch(url, data);
            if (response.status >= 200 && response.status < 300) {
                return response.data;
            } else {
                throw new Error(`Request failed with status code ${response.status}`);
            }
        } catch (error) {
            this.handleError(error);
        }
    }

    async delete(url, urlParams = '', data = null) {
        try {
            const formattedUrl = url + urlParams
    
            const response = await this.client.delete(formattedUrl, {
                data,
            });
    
            if (response.status >= 200 && response.status < 300) {
                return response.data;
            } else {
                throw new Error(`Request failed with status code ${response.status}`);
            }
        } catch (error) {
            this.handleError(error);
        }
    }

    handleError(error) {
        const status = error.response?.status || 'N/A';
        const method = error.config?.method?.toUpperCase() || 'N/A';
        const url = error.config?.url || 'N/A';
        const message = error.response?.data?.message || error.response?.data?.errorMsg || error.message;
        console.debug(`HTTP Error: ${method} ${url} → ${status} - ${message}`);
        throw error;
    }
}

export default ApiHelper;