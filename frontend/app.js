const WORKER_URL = "https://worker.es299.workers.dev";
// 👆 We'll update this URL after deployment — leave it for now

let sessionId = crypto.randomUUID();
let interviewStarted = false;

function appendMessage(role, text) {
  const chatBox = document.getElementById("chatBox");
  const div = document.createElement("div");
  div.className = `message ${role}`;
  div.textContent = text;
  chatBox.appendChild(div);
  chatBox.scrollTop = chatBox.scrollHeight;
  return div;
}

async function sendToWorker(message) {
  const response = await fetch(`${WORKER_URL}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, sessionId }),
  });
  const data = await response.json();
  return data.reply;
}

async function startInterview() {
  if (interviewStarted) return;
  interviewStarted = true;

  document.getElementById("startBtn").disabled = true;
  document.getElementById("sendBtn").disabled = false;

  const thinking = appendMessage("thinking", "⏳ Starting your interview...");
  const reply = await sendToWorker("Hello, I'm ready to start my technical interview.");
  thinking.remove();
  appendMessage("assistant", reply);
}

async function sendMessage() {
  const input = document.getElementById("userInput");
  const message = input.value.trim();
  if (!message) return;

  appendMessage("user", message);
  input.value = "";

  document.getElementById("sendBtn").disabled = true;
  const thinking = appendMessage("thinking", "⏳ Evaluating your answer...");

  const reply = await sendToWorker(message);
  thinking.remove();
  appendMessage("assistant", reply);

  document.getElementById("sendBtn").disabled = false;
}

// Allow Enter + Shift for new line, Enter alone to send
document.getElementById("userInput")?.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    if (!document.getElementById("sendBtn").disabled) sendMessage();
  }
});