import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, GetCommand } from "@aws-sdk/lib-dynamodb";
import crypto from "crypto";
import { expiredPage, notFoundPage, passwordPage } from "../shared/pages";
import type { APIGatewayProxyEventV2, APIGatewayProxyResultV2 } from "aws-lambda";

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

export const handler = async (event: APIGatewayProxyEventV2): Promise<APIGatewayProxyResultV2> => {
    try {
        const shortcode = event.pathParameters?.shortcode;

        if (!shortcode) {
            return {
                statusCode: 400,
                body: JSON.stringify({ message: "Shortcode is missing from the path." })
            };
        }

        const response = await docClient.send(new GetCommand({
            TableName: "url-shortener-table",
            Key: {
                shortcode: shortcode
            }
        }));

        if (!response.Item) {
            return {
                statusCode: 404,
                headers: { "Content-Type": "text/html; charset=utf-8" },
                body: notFoundPage()
            };
        }

        const item = response.Item;

        // 1. Expiration Check
        if (item.expiresAt) {
            const now = new Date();
            const expires = new Date(item.expiresAt);
            if (now > expires) {
                return {
                    statusCode: 410,
                    headers: { "Content-Type": "text/html; charset=utf-8" },
                    body: expiredPage()
                };
            }
        }

        // 2. Password Check
        if (item.passwordHash) {
            const queryPwd = event.queryStringParameters?.pwd;
            let authenticated = false;

            if (queryPwd) {
                const [salt, hash] = item.passwordHash.split(':');
                const verifyHash = crypto.scryptSync(queryPwd, salt, 64).toString('hex');
                if (verifyHash === hash) {
                    authenticated = true;
                }
            }

            if (!authenticated) {
                return {
                    statusCode: 200,
                    headers: { "Content-Type": "text/html; charset=utf-8" },
                    body: passwordPage(Boolean(queryPwd))
                };
            }
        }

        return {
            statusCode: 301,
            headers: {
                Location: item.originalUrl,
                "Cache-Control": "no-cache, no-store, must-revalidate"
            }
        };

    } catch (error) {
        console.error("Error redirecting:", error);
        return {
            statusCode: 500,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ message: "Internal Server Error" })
        };
    }
};
