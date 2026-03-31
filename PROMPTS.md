# AI Prompts Used During Development

This document contains all prompts used with AI assistants (GitHub Copilot, Claude, etc.) during the development of InterviewAI.

---

## Initial Project Setup

**Prompt:**
```
Build a technical interview simulator called "cf_ai_interview_prep".
It has a Cloudflare Worker backend in /worker and a React + Vite frontend in /frontend.

Product: A real technical interview experience with 3 phases:
1. DISCUSSION - AI asks DSA question, user explains approach
2. CODING - Python-only Monaco editor, run code with Pyodide
3. FEEDBACK - AI gives structured feedback

Frontend: React 18 + TypeScript + Vite + Monaco Editor + Pyodide
Backend: Cloudflare Workers + Durable Objects + Workers AI (Llama 3.3 70B)

Build ALL files completely. No placeholders. Production-ready code.
```

---

## Frontend Components

**Chat Interface:**
```
Create a ChatPanel component for the discussion phase with:
- Question card at top showing the coding problem
- Message bubbles (AI on left, user on right)
- Typing indicator with bouncing dots
- Text input with send button (Enter to send, Shift+Enter for newline)
- Approval banner with "Move to Coding →" button when approved
```

**Code Editor:**
```
Create EditorPanel with Monaco Editor:
- Python-only editor
- Dark theme matching design system
- Run button with Cmd+Enter shortcut
- Output console showing stdout/stderr
- Submit button for AI evaluation
```

**Loading Screen:**
```
Create a full-screen loading animation with:
- Animated logo pulse
- Progress messages: "Initializing...", "Loading Python...", "Ready!"
- Subtle animated dot grid background
```

---

## State Management

**Global State:**
```
Create InterviewContext with useReducer for:
- phase: 'loading' | 'discussion' | 'coding' | 'feedback'
- messages: array of AI and user messages
- code: Python code string
- feedback: evaluation results
- approved: boolean for approach approval

Actions: SET_PHASE, ADD_MESSAGE, SET_CODE, SET_FEEDBACK, SET_APPROVED
```

---

## Backend Implementation

**Durable Object for Conversation:**
```
Implement InterviewSession Durable Object that:
- Stores conversation history
- Maintains context across requests
- Never starts new questions - continues existing conversation
- Passes full history to Llama 3.3 for context-aware responses
```

**System Prompts:**
```
Discussion phase prompt:
- Ask ONE LeetCode-style problem with examples
- After user's first response, give brief feedback and IMMEDIATELY approve
- Don't ask endless questions - approve after reasonable discussion
- Include [APPROACH_APPROVED] marker at end

Evaluation prompt:
- Analyze code for correctness, complexity, edge cases, style
- Return JSON with detailed feedback
- Test against provided examples
- Be constructive and specific
```

---

## Bug Fixes

**Issue: TypeScript errors for CSS modules**
```
Create vite-env.d.ts with:
declare module '*.module.css' {
  const classes: { [key: string]: string };
  export default classes;
}
```

**Issue: index.html had old template**
```
Replace index.html with React Vite template:
- <div id="root"></div>
- <script type="module" src="/src/main.tsx"></script>
- Include Google Fonts and Pyodide CDN script
```

**Issue: AI not continuing conversation**
```
Fix Durable Object system prompt:
"CRITICAL: This is an ONGOING conversation. Review chat history. 
DO NOT start new questions - continue discussing the CURRENT problem."
```

**Issue: Excessive back-and-forth in discussion**
```
Update prompt to approve immediately after first response:
"When candidate responds with approach, give brief feedback (2-3 sentences)
and IMMEDIATELY add [APPROACH_APPROVED]. Do not ask more questions."

Add auto-approval hint after first user response:
if (userMessageCount >= 1) {
  effectivePrompt += "IMPORTANT: Give brief feedback and approve now."
}
```

**Issue: Worker returning 500 on transcribe endpoint**
```
Remove Whisper transcription feature (voice recording).
Simplify to text-based chat only.
Remove all voice-related components and hooks.
```

---

## Environment Variables

**Prompt:**
```
Make the application deployment-ready:
1. Use environment variables for Worker URL
2. Create .env.example files
3. Add .gitignore for secrets
4. Update constants.ts to use import.meta.env.VITE_WORKER_URL
5. Create .env.production with actual Worker URL
```

---

## LeetCode-Style Questions

**Prompt:**
```
Update AI to ask problems in LeetCode format:
- Clear problem statement
- 2-3 example test cases with Input/Output
- Constraints (e.g., "1 <= n <= 10^5")
- Format: "Example 1: Input: [1,2,3], Output: 6"

Update code template to include:
- Function signature with docstring
- Test cases section with examples
- Main block to run tests
```

---

## Detailed Feedback

**Prompt:**
```
Enhance evaluation endpoint to provide:
- Correctness: Test against examples, identify bugs
- Time Complexity: Detailed Big O analysis with explanation
- Space Complexity: Auxiliary space usage
- Edge Cases: Coverage of empty arrays, duplicates, large inputs
- Style: Variable names, pythonic idioms, readability
- Summary: 2-3 sentences on strengths and improvements
```

---

## Documentation

**Prompt:**
```
Create comprehensive README.md with:
- Project description and features
- Architecture diagram of components
- Quick start guide for local development
- Deployment instructions for Worker and Pages
- Troubleshooting section
- Live demo links

Include .env.example files and explain configuration.
Document all Cloudflare services used: Workers AI, Durable Objects, Pages.
```

---

## Git Setup

**Prompt:**
```
Prepare repository for submission:
1. Initialize git repository
2. Create .gitignore for node_modules, .env, .wrangler/
3. Add remote: git@github.com:bekiTil/cf_ai_interview_prep.git
4. Create comprehensive README.md
5. Create PROMPTS.md documenting all AI assistance
6. Commit and push all files
```

---

## Development Workflow

Throughout development, AI assistance was used for:

1. **Code Generation** - Initial scaffolding of components
2. **Bug Fixing** - Debugging TypeScript errors, CORS issues, state management
3. **Optimization** - Improving conversation flow, reducing API calls
4. **Documentation** - Writing clear README and deployment guides
5. **Best Practices** - TypeScript types, React patterns, error handling

**Tools Used:**
- GitHub Copilot (inline code suggestions)
- Claude/ChatGPT (architectural decisions, debugging)
- Cursor (AI-assisted refactoring)

---

## Key Learnings

1. **Durable Objects** are essential for maintaining conversation state
2. **System prompts** need to be very explicit about continuing conversations
3. **Pyodide** takes 2-3s to load, needs proper loading UI
4. **Workers AI** works great with Llama 3.3 for code evaluation
5. **Environment variables** critical for deployment flexibility

---

## Final Optimizations

**Prompt:**
```
Final polish before submission:
- Ensure all sensitive data uses environment variables
- Test full flow: discussion → coding → feedback
- Verify deployment instructions work
- Check all links in README
- Lint and format all code
- Add comments to complex logic
```

---

**Total Development Time:** ~4 hours with AI assistance
**Lines of Code:** ~3,000 (excluding node_modules)
**AI Contribution:** ~80% code generation, 20% manual refinement
