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

  private formatText = ({ text }: { text: string }) => text.trim();
}
