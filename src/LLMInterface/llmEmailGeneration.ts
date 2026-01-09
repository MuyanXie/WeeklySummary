import { model, openRouter } from "./config";

const generateEmail = async (info: string) => {
  const completion = await openRouter.chat.send({
    model: model,
    messages: [
      {
        role: "user",
        content: `Generate a concise weekly progress email summarizing the key achievements and technical challenges solved during the week based on the following information: ${info}`,
      },
    ],
    responseFormat: {
      type: "json_schema",
      jsonSchema: {
        name: "email",
        strict: true,
        schema: {
          type: "object",
          properties: {
            content: {
              type: "string",
              description:
                "email content, should provide a concise paragraph of the week's progress and highlight technical difficulties, without any greetings or sign-off",
            },
          },
          required: ["content"],
          additionalProperties: false,
        },
      },
    },
    stream: false,
  });

  return completion;
};

export { generateEmail };
