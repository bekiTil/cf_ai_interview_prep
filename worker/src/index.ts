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
    try {
      const { message, phase } = await request.json() as { message: string; phase: string };

      // System prompts based on phase
      const systemPrompts: Record<string, string> = {
        discussion: `You are a senior software engineer conducting a technical interview at a top tech company. 

CRITICAL: This is an ONGOING conversation. Review the entire chat history before responding. DO NOT start a new question - continue discussing the CURRENT problem.

Your job:
1. If this is the first message (no history), ask ONE clear DSA problem in LeetCode style format:
   - Clear problem statement
   - Include 2-3 example test cases with input/output
   - Mention constraints (e.g., "1 <= n <= 10^5")
   - Format like: "Example 1: Input: [1,2,3], Output: 6"

2. When the candidate responds with their approach, provide brief feedback on their solution:
   - Acknowledge their approach
   - Mention the optimal approach if theirs differs
   - State the time/space complexity
   - Then IMMEDIATELY add [APPROACH_APPROVED] at the end

Keep the feedback concise (2-3 sentences max). Don't ask more questions. Approve and move to coding.

Example response after their approach:
"Good thinking! Your hash map approach works and has O(n) time complexity. For a sorted array, binary search would be more optimal at O(log n). Let's implement your solution! [APPROACH_APPROVED]"`,
        
        coding: `You are a senior software engineer monitoring a coding interview. Provide brief encouragement and answer specific questions about the problem if asked. Keep responses concise.`,
      };

      const systemPrompt = systemPrompts[phase] || systemPrompts.discussion;

      // Add user message to history
      this.history.push({ role: "user", content: message });

      console.log("Chat history length:", this.history.length);
      console.log("Last user message:", message);

      // Count user messages (every 2 items in history is one exchange)
      const userMessageCount = Math.floor(this.history.length / 2);
      
      // Call Llama 3.3
      const ai = (this.env as unknown as Env).AI;
      
      // Add hint to approve immediately after first response
      let effectivePrompt = systemPrompt;
      if (userMessageCount >= 1 && phase === 'discussion') {
        effectivePrompt += "\n\nIMPORTANT: The candidate has explained their approach. Give brief feedback (2-3 sentences) and IMMEDIATELY approve by adding [APPROACH_APPROVED] at the end. Do not ask more questions.";
      }
      
      const response = await ai.run("@cf/meta/llama-3.3-70b-instruct-fp8-fast", {
        messages: [
          { role: "system", content: effectivePrompt },
          ...this.history
        ],
        max_tokens: 256,
      }) as { response: string };

      let reply = response.response;

      // Store question if this is the first message
      if (this.history.length === 1) {
        this.question = reply;
      }

      // Check for approval and strip marker
      const approved = reply.includes("[APPROACH_APPROVED]");
      reply = reply.replace("[APPROACH_APPROVED]", "").trim();

      // Add AI reply to history
      this.history.push({ role: "assistant", content: reply });

      return Response.json({ reply, approved });
    } catch (error) {
      console.error("Chat error:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      return Response.json({ error: "Failed to process chat: " + errorMessage }, { status: 500 });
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
          "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type",
        },
      });
    }

    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Content-Type": "application/json",
    };

    try {
      // Transcribe audio to text
      if (path === "/transcribe" && request.method === "POST") {
        try {
          const formData = await request.formData();
          const audio = formData.get("audio");

          if (!audio || !(audio instanceof File)) {
            return Response.json({ error: "No audio file provided" }, { status: 400, headers: corsHeaders });
          }

          console.log("Received audio file:", audio.type, audio.size);

          // Get audio as blob
          const audioBlob = await audio.arrayBuffer();
          
          // Call Whisper with blob
          const inputs = {
            audio: Array.from(new Uint8Array(audioBlob)),
          };

          console.log("Calling Whisper with", inputs.audio.length, "bytes");

          const response = await env.AI.run("@cf/openai/whisper", inputs);
          
          console.log("Whisper response:", response);

          // Type guard the response
          const aiResponse = response as { text?: string; vtt?: string } | null;
          
          if (!aiResponse) {
            throw new Error("No response from Whisper");
          }

          // Whisper can return text or vtt
          const transcribedText = aiResponse.text || aiResponse.vtt || "";

          return Response.json({ text: transcribedText }, { headers: corsHeaders });
        } catch (error) {
          console.error("Transcription error:", error);
          const errorMessage = error instanceof Error ? error.message : String(error);
          return Response.json(
            { error: "Transcription failed: " + errorMessage },
            { status: 500, headers: corsHeaders }
          );
        }
      }

      // Chat with AI
      if (path === "/chat" && request.method === "POST") {
        const { message, sessionId, phase } = await request.json() as {
          message: string;
          sessionId: string;
          phase: string;
        };

        if (!message || !sessionId) {
          return Response.json(
            { error: "Missing message or sessionId" },
            { status: 400, headers: corsHeaders }
          );
        }

        // Get Durable Object by session ID
        const id = env.INTERVIEW_SESSION.idFromName(sessionId);
        const stub = env.INTERVIEW_SESSION.get(id);

        // Forward to Durable Object
        const doRequest = new Request("http://do/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message, phase }),
        });

        const doResponse = await stub.fetch(doRequest);
        const data = await doResponse.json();

        return Response.json(data, { headers: corsHeaders });
      }

      // Evaluate code
      if (path === "/evaluate" && request.method === "POST") {
        const { code, question } = await request.json() as {
          code: string;
          question: string;
          sessionId: string;
        };

        if (!code || !question) {
          return Response.json(
            { error: "Missing code or question" },
            { status: 400, headers: corsHeaders }
          );
        }

        // Call Llama 3.3 for evaluation
        const response = await env.AI.run("@cf/meta/llama-3.3-70b-instruct-fp8-fast", {
          messages: [
            {
              role: "system",
              content: `You are an expert technical interviewer evaluating a coding solution. 

Evaluate the following Python code for this question and provide detailed, constructive feedback.

Return ONLY valid JSON (no markdown, no extra text) in this exact format:
{
  "score": <number 0-10>,
  "correctness": "<Detailed assessment: Does it solve the problem? Are there bugs? Test it against the examples.>",
  "timeComplexity": "<Analysis with Big O notation. Explain why. Compare to optimal.>",
  "spaceComplexity": "<Analysis with Big O notation. Explain auxiliary space usage.>",
  "edgeCases": "<How well are edge cases handled? Empty arrays, single elements, duplicates, large inputs, etc.>",
  "style": "<Code quality: variable names, readability, comments, pythonic idioms, best practices>",
  "summary": "<2-3 sentence overall assessment and key improvements they should focus on>"
}

Be thorough, specific, and constructive. Mention what they did well AND what to improve.`
            },
            {
              role: "user",
              content: `Question: ${question}\n\nCandidate's Solution:\n\`\`\`python\n${code}\n\`\`\``
            }
          ],
          max_tokens: 1024,
        }) as { response: string };

        try {
          // Parse JSON from response
          let jsonStr = response.response.trim();
          
          // Remove markdown code blocks if present
          jsonStr = jsonStr.replace(/```json\n?/g, '').replace(/```\n?/g, '');
          
          const feedback = JSON.parse(jsonStr);

          // Validate required fields
          const requiredFields = ['score', 'correctness', 'timeComplexity', 'spaceComplexity', 'edgeCases', 'style', 'summary'];
          for (const field of requiredFields) {
            if (!(field in feedback)) {
              throw new Error(`Missing field: ${field}`);
            }
          }

          return Response.json(feedback, { headers: corsHeaders });
        } catch (parseError) {
          console.error("Failed to parse AI response:", response.response);
          
          // Return fallback feedback
          return Response.json({
            score: 5,
            correctness: "Unable to fully evaluate at this time. Please try again.",
            timeComplexity: "Not evaluated",
            spaceComplexity: "Not evaluated",
            edgeCases: "Not evaluated",
            style: "Not evaluated",
            summary: "There was an error processing your submission. Please try submitting again."
          }, { headers: corsHeaders });
        }
      }

      return Response.json({ error: "Not found" }, { status: 404, headers: corsHeaders });
    } catch (error) {
      console.error("Worker error:", error);
      return Response.json(
        { error: "Internal server error" },
        { status: 500, headers: corsHeaders }
      );
    }
  },
};
