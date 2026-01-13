import { BedrockRuntimeClient, InvokeModelCommand } from "@aws-sdk/client-bedrock-runtime";

const client = new BedrockRuntimeClient({});

export async function generateCaption(animalDetails: {
    name: string;
    breed: string;
    details: string;
    shelter: string;
}) {
    const prompt = `
    You are a witty and endearing social media manager for an animal foster agency.
    Create a mildly entertaining and heart-warming social media caption for this animal:
    Name: ${animalDetails.name}
    Breed: ${animalDetails.breed}
    Details: ${animalDetails.details}
    Currently at: ${animalDetails.shelter}

    The caption should make people want to adopt them. Keep it short (2-3 sentences).
  `;

    const input = {
        modelId: "anthropic.claude-3-haiku-20240307-v1:0",
        contentType: "application/json",
        accept: "application/json",
        body: JSON.stringify({
            anthropic_version: "bedrock-2023-05-31",
            max_tokens: 200,
            messages: [
                {
                    role: "user",
                    content: [
                        {
                            type: "text",
                            text: prompt,
                        },
                    ],
                },
            ],
        }),
    };

    try {
        const response = await client.send(new InvokeModelCommand(input));
        const responseBody = JSON.parse(new TextDecoder().decode(response.body));
        return responseBody.content[0].text.trim();
    } catch (error) {
        console.error("Error generating caption:", error);
        return "This adorable animal is looking for a forever home! ❤️";
    }
}
