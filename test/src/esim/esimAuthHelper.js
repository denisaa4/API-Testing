import ApiHelper from '../utils/apiHelper.js';
import ApiClient from '../utils/apiClient.js';
import AuthDataResolver from '../utils/authDataResolver.js';

/**
 * Authenticates for eSIM tests based on the deployed environment.
 * - Pago App host (pago.cloud): form-encoded POST to /authentication/uaa/oauth/token
 * - SDK host (sdk.dev.cloud.pago.ro): JSON POST to /api/auth/token with Basic auth
 *
 * Sets global.accessToken and returns an ApiHelper client ready for API calls.
 */
export async function authenticate() {
    const authClient = new ApiClient(true);
    const helper = new ApiHelper(authClient);
    const authTokenRequest = AuthDataResolver.getAuthRequest('esim');

    if (authClient.isPagoApp) {
        // Pago App auth flow (form-encoded)
        const authResponse = await helper.post(`${authClient.host}/authentication/uaa/oauth/token`, authTokenRequest, true);
        global.accessToken = authResponse.access_token;
    } else {
        // SDK auth flow (JSON + Basic auth)
        const authResponse = await helper.post(`${authClient.host}/api/auth/token`, authTokenRequest);
        global.accessToken = authResponse.accessToken;
    }

    // Return a non-auth client that injects the token automatically
    const apiClient = new ApiClient();
    return new ApiHelper(apiClient);
}
