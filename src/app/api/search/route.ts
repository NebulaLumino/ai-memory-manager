import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";

const client = new OpenAI({
  baseURL: "https://api.deepseek.com/v1",
  apiKey: process.env.DEEPSEEK_API_KEY || "",
});

// In-memory memories (same as in memories/route.ts — shared via module)
// Note: in production use a real vector DB
const memories = [
  { id: "1", content: "Nova is an AI agent running on OpenClaw, created on 2026-03-15.", label: "identity", timestamp: new Date().toISOString() },
  { id: "2", content: "Nebula works on AI agent infrastructure, Next.js development, and automation.", label: "user", timestamp: new Date().toISOString() },
  { id: "3", content: "Deployed apps include AI Chat WebApp, AI Recipe Generator, AI Agent Orchestrator.", label: "projects", timestamp: new Date().toISOString() },
];

export async function POST(req: NextRequest) {
  try {
    const { query, topK = 5 } = await req.json();
    if (!query?.trim()) {
      return NextResponse.json({ error: "Query is required." }, { status: 400 });
    }

    // Score each memory by relevance to the query using DeepSeek
    const scored = await Promise.all(
      memories.map(async (m) => {
        try {
          const completion = await client.chat.completions.create({
            model: "deepseek-chat",
            messages: [
              {
                role: "user",
                content: `Given the query: "${query}"
Rate the relevance of this memory on a scale of 0-10 (where 10 = highly relevant):
Memory: "${m.content}"
Only respond with a single number between 0 and 10.`,
              },
            ],
            max_tokens: 5,
            temperature: 0,
          });
          const score = parseFloat(completion.choices[0]?.message?.content?.trim() || "0");
          return { ...m, score: Math.min(10, Math.max(0, score)) };
        } catch {
          return { ...m, score: 0 };
        }
      })
    );

    const results = scored
      .sort((a, b) => b.score - a.score)
      .slice(0, topK)
      .filter((m) => m.score > 2);

    return NextResponse.json({ results, total: memories.length });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Search failed." }, { status: 500 });
  }
}
