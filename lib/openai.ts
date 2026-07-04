import "server-only";

const OPENAI_RESPONSES_URL = "https://api.openai.com/v1/responses";

type OpenAIMessage = {
  role: "system" | "user";
  content: string;
};

type CreateStructuredResponseOptions = {
  input: OpenAIMessage[];
  schemaName: string;
  schema: Record<string, unknown>;
  maxOutputTokens?: number;
};

type OpenAIResponseContent = {
  type?: string;
  text?: unknown;
};

type OpenAIResponseOutput = {
  type?: string;
  content?: OpenAIResponseContent[];
};

type OpenAIResponseBody = {
  output?: OpenAIResponseOutput[];
  output_text?: unknown;
  error?: {
    message?: string;
  } | null;
};

export class OpenAIConfigurationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "OpenAIConfigurationError";
  }
}

export class OpenAIRequestError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "OpenAIRequestError";
  }
}

export async function createStructuredResponse({
  input,
  schemaName,
  schema,
  maxOutputTokens = 1200,
}: CreateStructuredResponseOptions) {
  const apiKey = process.env.OPENAI_API_KEY?.trim();

  if (!apiKey) {
    throw new OpenAIConfigurationError(
      "尚未設定 OpenAI API Key，AI 分析與草稿生成功能暫時無法使用。",
    );
  }

  const response = await fetch(OPENAI_RESPONSES_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL?.trim() || "gpt-4.1",
      input,
      store: false,
      max_output_tokens: maxOutputTokens,
      temperature: 0.2,
      text: {
        format: {
          type: "json_schema",
          name: schemaName,
          schema,
          strict: true,
        },
      },
    }),
  });

  const body = (await response.json().catch(() => null)) as OpenAIResponseBody | null;

  if (!response.ok) {
    throw new OpenAIRequestError(
      body?.error?.message || `OpenAI request failed with status ${response.status}.`,
    );
  }

  const text = extractOutputText(body);

  if (!text) {
    throw new OpenAIRequestError("OpenAI response did not include output text.");
  }

  return text;
}

function extractOutputText(body: OpenAIResponseBody | null) {
  if (typeof body?.output_text === "string") {
    return body.output_text;
  }

  for (const output of body?.output ?? []) {
    for (const content of output.content ?? []) {
      if (content.type === "output_text" && typeof content.text === "string") {
        return content.text;
      }
    }
  }

  return null;
}
