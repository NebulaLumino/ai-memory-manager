import { NextRequest, NextResponse } from "next/server";

// Simple in-memory store for demo
// In production, use a real vector DB (Pinecone, Qdrant, etc.)
const memories: Array<{ id: string; content: string; label: string; timestamp: string }> = [
  { id: "1", content: "Nova is an AI agent running on OpenClaw, created on 2026-03-15.", label: "identity", timestamp: new Date().toISOString() },
  { id: "2", content: "Nebula works on AI agent infrastructure, Next.js development, and automation.", label: "user", timestamp: new Date().toISOString() },
  { id: "3", content: "Deployed apps include AI Chat WebApp, AI Recipe Generator, AI Agent Orchestrator.", label: "projects", timestamp: new Date().toISOString() },
];

export async function GET() {
  return NextResponse.json({ memories });
}

export async function POST(req: NextRequest) {
  try {
    const { content, label } = await req.json();
    if (!content?.trim()) {
      return NextResponse.json({ error: "Memory content is required." }, { status: 400 });
    }
    const memory = {
      id: Date.now().toString(),
      content: content.trim(),
      label: label || "general",
      timestamp: new Date().toISOString(),
    };
    memories.push(memory);
    return NextResponse.json({ memory }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to add memory." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { id } = await req.json();
    const idx = memories.findIndex((m) => m.id === id);
    if (idx === -1) return NextResponse.json({ error: "Memory not found." }, { status: 404 });
    memories.splice(idx, 1);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Failed to delete memory." }, { status: 500 });
  }
}
