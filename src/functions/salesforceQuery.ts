/// <reference types="node" />
import { app, HttpRequest, HttpResponseInit, InvocationContext } from "@azure/functions";

/**
 * Refreshes the Salesforce access token using the refresh token.
 * 
 * @returns {Promise<string>} - A promise that resolves with the new access token.
 */
async function refreshSalesforceToken(context: InvocationContext): Promise<string> {
    const clientId = process.env.CLIENT_ID;
    const clientSecret = process.env.CLIENT_SECRET;
    const refreshToken = process.env.REFRESH_TOKEN;
    const tokenUrl = process.env.ACCESS_TOKEN_URL;

    if (!clientId || !clientSecret || !refreshToken || !tokenUrl) {
        throw new Error("Missing Salesforce refresh token configuration in environment variables.");
    }

    const params = new URLSearchParams();
    params.append("grant_type", "refresh_token");
    params.append("client_id", clientId);
    params.append("client_secret", clientSecret);
    params.append("refresh_token", refreshToken);

    context.log("Refreshing Salesforce access token...");

    const response = await fetch(tokenUrl, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: params.toString(),
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(`Failed to refresh token: ${response.status} - ${JSON.stringify(errorData)}`);
    }

    const data: any = await response.json();
    return data.access_token;
}

/**
 * Executes a SOQL query on Salesforce and returns results.
 * 
 * @param {HttpRequest} req - The HTTP request.
 * @param {InvocationContext} context - The Azure Functions context object.
 * @returns {Promise<HttpResponseInit>} - A promise that resolves with the HTTP response.
 */
export async function querySalesforce(
    req: HttpRequest,
    context: InvocationContext
): Promise<HttpResponseInit> {
    context.log(`Http function processed request for url "${req.url}"`);

    try {
        // Reads query from request body (accepts JSON body with: {"query": "string"})
        const body: any = await req.json();
        const query = body?.query;

        if (!query) {
            return {
                status: 400,
                jsonBody: { error: "Please pass a 'query' in the request body" },
            };
        }

        const instanceUrl = process.env.SF_INSTANCE_URL;

        if (!instanceUrl) {
            context.error("Salesforce configuration missing: SF_INSTANCE_URL");
            return {
                status: 500,
                jsonBody: { error: "Salesforce instance URL missing in environment variables." },
            };
        }

        // Automatically refresh token before the call
        let accessToken: string;
        try {
            accessToken = await refreshSalesforceToken(context);
        } catch (error: any) {
            context.error(`Token refresh failed: ${error.message}`);
            return {
                status: 500,
                jsonBody: { error: `Authentication Error: ${error.message}` },
            };
        }

        // Call Salesforce REST API: /services/data/v66.0/query?q=<SOQL>
        const sfUrl = `${instanceUrl}/services/data/v66.0/query?q=${encodeURIComponent(query)}`;

        context.log(`Executing SOQL query: ${query}`);

        const response = await fetch(sfUrl, {
            method: "GET",
            headers: {
                Authorization: `Bearer ${accessToken}`,
                "Content-Type": "application/json",
            },
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => null);
            const errorMessage = errorData ? JSON.stringify(errorData) : await response.text();
            context.error(`Salesforce API error: ${response.status} - ${errorMessage}`);
            return {
                status: response.status,
                jsonBody: { error: `Salesforce API error: ${errorMessage}` },
            };
        }

        const data = await response.json();

        // Return parsed JSON response
        return {
            status: 200,
            jsonBody: data,
        };
    } catch (error: any) {
        context.error(`Internal server error: ${error.message}`);
        return {
            status: 500,
            jsonBody: { error: `Internal Server Error: ${error.message}` },
        };
    }
}

app.http("querySalesforce", {
    methods: ["POST"],
    authLevel: "anonymous",
    route: "salesforce/query",
    handler: querySalesforce,
});
