import * as express from "express";

import { PromptGenerator } from "../../../service/promptGenerator";
import { GeminiInstance } from "../../../service/geminiInstance";
import { RequiredInDotEnv } from "../../../errors/RequiredInDotEnv";

export class OpenAIController {
  async send(req: express.Request, res: express.Response) {
    try {
      const { text } = req.body;

      if (!text) {
        throw new Error("'text' param is required.");
      }

      const formattedText = this.formatText({ text });
      const planPrompt = PromptGenerator.generatePlan({ text: formattedText });

      const gemini = new GeminiInstance();
      const plan = await gemini.sendMessage(planPrompt);

      res.send({ plan });
    } catch (err) {
      res.status(500).send({ error: err });
    }
  }

  async stream(req: express.Request, res: express.Response) {
    try {
      const { text } = req.body;

      if (!text) {
        throw new Error("'text' param is required.");
      }

      const formattedText = this.formatText({ text });
      const planPrompt = PromptGenerator.generatePlan({ text: formattedText });

      // Set SSE headers before any await
      res.setHeader("Content-Type", "text/event-stream");
      res.setHeader("Cache-Control", "no-cache");
      res.setHeader("Connection", "keep-alive");
      if ((res as any).flushHeaders) (res as any).flushHeaders();

      const gemini = new GeminiInstance();
      const stream = gemini.sendMessageStream(planPrompt);

      for await (const chunk of stream as unknown as AsyncIterable<any>) {
        const delta = chunk?.choices?.[0]?.delta?.content;
        if (delta) {
          res.write("data: " + JSON.stringify({ chunk: delta }) + "\n\n");
        }
      }

      res.write("data: [DONE]\n\n");
      res.end();
    } catch (err) {
      try {
        res.write("data: " + JSON.stringify({ error: String(err) }) + "\n\n");
      } catch (e) {
        // ignore
      }
      res.end();
    }
  }

  private formatText = ({ text }: { text: string }) => text.trim();
}
