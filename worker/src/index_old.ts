import { DurableObject } from "cloudflare:workers";

export interface Env {
  AI: Ai;
  INTERVIEW_SESSION: DurableObjectNamespace;
}

/**
 * Durable Object - Manages session state and conversation history
 */
export class InterviewSession extends DurableObject {
  private history: { role: string; content: string }[] = [];
  private question: string = "";
  private phase: string = "discussion";

  /**
   * Handle requests to the Durable Object
   */
  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname;

    if (path === "/chat") {
      return this.handleChat(request);
    }

    return new Response("Not found", { status: 404 });
  }

  /**
   * Handle chat messages
   */
  private async handleChat(request: Request): Promise<Response> {
    const { message, phase } = await request.json() as { message: string; phase: string };

    this.phase = phase;

    // System prompts based on phase
    const systemPrompts: Record<string, string> = {
      discussion: `You are a senior software engineer conducting a technical interview at a top tech company (Google/Meta/Amazon). 

Your role in the DISCUSSION phase:
1. Ask ONE challenging Data Structures & Algorithms question
2. Engage in Socratic dialogue - ask clarifying questions about their approach
3. Guide them to think through edge cases, time/space complexity
4. When you are FULLY satisfied with their approach, add [APPROACH_APPROVED] at the END of your response

Be thorough but encouraging. Don't approve too quickly - ensure they've thought through the complete solution approach.`,
      
      coding: `You are a senior software engineer monitoring a coding interview. Provide brief encouragement and answer specific questions about the problem if asked. Keep responses concise.`,
    };

    const systemPrompt = systemPrompts[phase] || systemPrompts.discussion;

    // Add user message to history
    this.history.push({ role: "user", content: message });

    try {
      // Call Llama 3.3
      const ai = (this.env as unknown as Env).AI;
      const response = await ai.run("@cf/meta/llama-3.3-70b-instruct-fp8-fast", {
        messages: [
          { role: "system", content: systemPrompt },
          ...this.history
        ]
      }) as { response: string };

      const reply = response.response;

      // Store question if this is the first message
      if (this.history.length === 1) {
        this.question = reply;
      }

      // Add AI reply to history
      this.history.push({ role: "assistant", content: reply });

      // Check for approval
      const approved = reply.includes("[APPROACH_APPROVED]");

      return Response.json({ reply, approved });
    } catch (error) {
      console.error("Chat error:", error);
      return Response.json({ error: "Failed to process chat" }, { status: 500 });
    }
  }
}

/**
 * Main Worker - Routes requests
 */
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname;

    // Handle CORS
    if (request.method === "OPTIONS") {
      return new Response(null, {
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type",
        },
      });
    }

    const url = new URL(request.url);

    if (url.pathname === "/chat" && request.method === "POST") {
      const { message, sessionId } = await request.json() as {
        message: string;
        sessionId: string;
      };

      // Get or create a Durable Object session
      const id = env.INTERVIEW_SESSION.idFromName(sessionId);
      const session = env.INTERVIEW_SESSION.get(id);

      // Forward request to Durable Object
      const response = await session.fetch("https://do/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });

      const data = await response.json();

      return Response.json(data, {
        headers: { "Access-Control-Allow-Origin": "*" },
      });
    }

    return new Response("Not found", { status: 404 });
  },
};