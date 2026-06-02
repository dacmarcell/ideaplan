import OpenAI from "openai";
import { env } from "../config/env";

export class GeminiInstance {
  private readonly openai: OpenAI;

  readonly url = "https://generativelanguage.googleapis.com/v1beta/openai/";
  readonly model = "gemini-2.5-flash";

  constructor() {
    this.openai = new OpenAI({
      apiKey: env.GEMINI_API_KEY,
      baseURL: this.url,
    });
  }

  sendMessage = async (content: string) => {
    try {
      const completion = await this.openai.chat.completions.create({
        model: this.model,
        messages: [{ role: "user", content }],
        max_tokens: 8192,
      });

      const response = completion.choices[0].message.content;
      return response;
    } catch (err) {
      console.error("Error sending message to OpenAI Nemotron:", err);
      throw err;
    }
  };

  // Returns an async iterable when `stream: true` is set so callers can iterate chunks
  sendMessageStream(content: string) {
    try {
      return this.openai.chat.completions.create({
        model: this.model,
        messages: [{ role: "user", content }],
        max_tokens: 8192,
        stream: true,
      });
    } catch (err) {
      console.error("Error creating streaming completion:", err);
      throw err;
    }
  }
}
