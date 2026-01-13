/// <reference path="./.sst/platform/config.d.ts" />

export default $config({
    app(input) {
        return {
            name: "my-free-vibe-app",
            removal: input?.stage === "production" ? "retain" : "remove",
            home: "aws",
        };
    },
    async run() {
        // 1. Storage: S3 Bucket (5GB Free for 12 months)
        const bucket = new sst.aws.Bucket("MyFiles", {
            access: "public",
        });

        // 2. Database: DynamoDB (25GB Always Free)
        const table = new sst.aws.Dynamo("MyTable", {
            fields: {
                userId: "string",
                animalId: "string",
                type: "string", // Used for public feed GSI
            },
            primaryIndex: { hashKey: "userId", rangeKey: "animalId" },
            globalIndexes: {
                PublicFeed: { hashKey: "type", rangeKey: "animalId" },
            },
        });

        // 3. Authentication: Cognito (50k MAUs Always Free)
        const auth = new sst.aws.Cognito("MyAuth", {
            usernames: ["email"],
        });

        // 4. Compute: Lambda Function (1M requests/mo Always Free)
        const api = new sst.aws.Function("MyApi", {
            handler: "src/api.handler",
            link: [bucket, table],
            url: true,
            permissions: [
                {
                    actions: ["bedrock:InvokeModel"],
                    resources: ["*"],
                },
            ],
        });

        // 5. Frontend: Static Site (CloudFront Always Free tier)
        const site = new sst.aws.StaticSite("MyWeb", {
            path: "web",
            build: {
                command: "npm run build",
                output: "dist",
            },
            environment: {
                VITE_API_URL: api.url,
                VITE_REGION: aws.config.region,
                VITE_USER_POOL_ID: auth.userPool,
                VITE_USER_POOL_CLIENT_ID: auth.userPoolClient,
            },
        });

        return {
            endpoint: api.url,
            site: site.url,
        };
    },
});
