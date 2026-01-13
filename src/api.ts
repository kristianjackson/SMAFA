import { Resource } from "sst";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, PutCommand, QueryCommand } from "@aws-sdk/lib-dynamodb";
import { v4 as uuidv4 } from "uuid";
import { generateCaption } from "./ai";

const s3 = new S3Client({});
const db = DynamoDBDocumentClient.from(new DynamoDBClient({}));

export const handler = async (event: any) => {
    const method = event.requestContext.http.method;
    const path = event.requestContext.http.path;

    // Simple routing
    if (method === "GET" && path === "/animals") {
        return handleGetPublicFeed();
    } else if (method === "GET" && path === "/my-animals") {
        return handleGetMyAnimals(event);
    } else if (method === "POST" && path === "/animals") {
        return handleCreateAnimal(event);
    }

    return {
        statusCode: 404,
        body: JSON.stringify({ message: "Not found" }),
    };
};

async function handleGetPublicFeed() {
    try {
        const result = await db.send(new QueryCommand({
            TableName: Resource.MyTable.name,
            IndexName: "PublicFeed",
            KeyConditionExpression: "#type = :type",
            ExpressionAttributeNames: { "#type": "type" },
            ExpressionAttributeValues: { ":type": "ANIMAL" },
        }));

        return {
            statusCode: 200,
            body: JSON.stringify(result.Items),
        };
    } catch (error: any) {
        return { statusCode: 500, body: JSON.stringify({ error: error.message }) };
    }
}

async function handleGetMyAnimals(event: any) {
    const userId = getUserId(event);
    if (!userId) return { statusCode: 401, body: "Unauthorized" };

    try {
        const result = await db.send(new QueryCommand({
            TableName: Resource.MyTable.name,
            KeyConditionExpression: "userId = :userId",
            ExpressionAttributeValues: { ":userId": userId },
        }));

        return {
            statusCode: 200,
            body: JSON.stringify(result.Items),
        };
    } catch (error: any) {
        return { statusCode: 500, body: JSON.stringify({ error: error.message }) };
    }
}

async function handleCreateAnimal(event: any) {
    const userId = getUserId(event);
    if (!userId) return { statusCode: 401, body: "Unauthorized" };

    try {
        const body = JSON.parse(event.body);
        const { name, breed, details, shelter, contactInfo, imageBase64 } = body;

        const animalId = uuidv4();
        let imageUrl = "";

        // Handle Image Upload to S3
        if (imageBase64) {
            const buffer = Buffer.from(imageBase64.replace(/^data:image\/\w+;base64,/, ""), "base64");
            const key = `animals/${userId}/${animalId}.jpg`;
            await s3.send(new PutObjectCommand({
                Bucket: Resource.MyFiles.name,
                Key: key,
                Body: buffer,
                ContentType: "image/jpeg",
            }));
            // Construct public URL (assuming bucket is public as configured in sst.config.ts)
            imageUrl = `https://${Resource.MyFiles.name}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;
        }

        // Generate AI Caption
        const caption = await generateCaption({ name, breed, details, shelter });

        // Save to DynamoDB
        const animal = {
            userId,
            animalId,
            type: "ANIMAL",
            name,
            breed,
            details,
            shelter,
            contactInfo,
            imageUrl,
            caption,
            createdAt: new Date().toISOString(),
        };

        await db.send(new PutCommand({
            TableName: Resource.MyTable.name,
            Item: animal,
        }));

        return {
            statusCode: 201,
            body: JSON.stringify(animal),
        };
    } catch (error: any) {
        return { statusCode: 500, body: JSON.stringify({ error: error.message }) };
    }
}

function getUserId(event: any) {
    // In a real app with Cognito authorizer on API Gateway:
    // return event.requestContext.authorizer?.jwt.claims.sub;

    // For this MVP/Function URL, we'll expect a header 'x-user-id' for now
    // OR the decoded JWT if sent in Authorization header.
    // Simplifying for the sake of the demonstration:
    return event.headers["x-user-id"] || "guest";
}
