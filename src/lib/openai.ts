import OpenAI from "openai";
import { ChecklistItem } from "./types";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

interface GeneratedChecklist {
  title: string;
  description: string;
  items: ChecklistItem[];
}

export async function generateChecklist(
  prompt: string
): Promise<GeneratedChecklist> {
  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "system",
        content: `You are a checklist generator. Given a user's description, return a JSON object with:
- title (string): A clear, concise title for the checklist
- description (string): A brief 1-2 sentence description of what this checklist covers
- items (array): An array of objects, each with "text" (string, actionable item) and "order" (number, starting at 1)

Generate 8-25 actionable, specific checklist items. Each item should be a clear task that can be checked off.
Return ONLY valid JSON, no markdown or extra text.`,
      },
      { role: "user", content: prompt },
    ],
    response_format: { type: "json_object" },
    temperature: 0.7,
    max_tokens: 1500,
  });

  const content = completion.choices[0].message.content;
  if (!content) {
    throw new Error("No response from AI");
  }

  return JSON.parse(content);
}
