const $ = (id) => document.getElementById(id);
const promptBox = $("prompt"), sendBtn = $("sendBtn"), messages = $("messages");
let chatStarted = false, busy = false, chatHistory = [];

function startChat() {
  if (!chatStarted) {
    $("welcome").classList.add("hidden");
    $("chatArea").classList.remove("hidden");
    chatStarted = true;
  }
}
function addMessage(text, who) {
  startChat();
  const row = document.createElement("div");
  row.className = `message ${who}`;
  const avatar = document.createElement("div");
  avatar.className = "msg-avatar";
  avatar.textContent = who === "user" ? "YOU" : "Z";
  const bubble = document.createElement("div");
  bubble.className = "bubble";
  bubble.textContent = text;
  row.append(avatar, bubble);
  messages.appendChild(row);
  $("chatArea").scrollTop = $("chatArea").scrollHeight;
  return bubble;
}
function addHistory(title) {
  const box = $("history");
  const empty = box.querySelector(".history-empty");
  if (empty) empty.remove();
  const item = document.createElement("div");
  item.className = "history-item";
  item.textContent = title;
  box.prepend(item);
}
async function sendMessage(text) {
  text = (text || "").trim();
  if (!text || busy) return;
  busy = true; sendBtn.disabled = true;
  promptBox.value = ""; promptBox.style.height = "auto";
  addMessage(text, "user");
  if (chatHistory.length === 0) addHistory(text);
  chatHistory.push({role:"user", content:text});
  const waiting = addMessage("در حال آماده‌سازی پاسخ...", "assistant");
  waiting.classList.add("typing");
  try {
    const response = await fetch("/api/chat", {
      method:"POST", headers:{"Content-Type":"application/json"},
      body:JSON.stringify({messages:chatHistory})
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.detail || "ارتباط با سرویس هوش مصنوعی برقرار نشد.");
    waiting.classList.remove("typing");
    waiting.textContent = data.reply;
    chatHistory.push({role:"assistant", content:data.reply});
  } catch (err) {
    waiting.classList.remove("typing");
    waiting.textContent = "این نسخه هنوز به مدل هوش مصنوعی متصل نشده است.\n\nبرای فعال‌شدن پاسخ واقعی، سرور را با تنظیمات API اجرا کن. جزئیات در فایل README_FA.md آمده است.\n\nپیام فنی: " + err.message;
  } finally {
    busy = false; sendBtn.disabled = false; promptBox.focus();
    $("chatArea").scrollTop = $("chatArea").scrollHeight;
  }
}
sendBtn.addEventListener("click", () => sendMessage(promptBox.value));
promptBox.addEventListener("keydown", e => {
  if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(promptBox.value); }
});
promptBox.addEventListener("input", () => { promptBox.style.height="auto"; promptBox.style.height=Math.min(promptBox.scrollHeight,140)+"px"; });
document.querySelectorAll(".suggestion").forEach(btn => btn.addEventListener("click", () => sendMessage(btn.dataset.prompt)));
$("newChat").addEventListener("click", () => {
  chatHistory=[]; messages.replaceChildren(); chatStarted=false;
  $("chatArea").classList.add("hidden"); $("welcome").classList.remove("hidden");
  promptBox.value=""; $("sidebar").classList.remove("open");
});
$("menuToggle").addEventListener("click", () => $("sidebar").classList.toggle("open"));
$("attachBtn").addEventListener("click", () => $("fileInput").click());
$("fileInput").addEventListener("change", e => {
  const f=e.target.files[0]; if(f) addMessage("فایل انتخاب‌شده: "+f.name+"\nدر نسخه فعلی، تحلیل فایل هنوز فعال نشده است.","assistant");
  e.target.value="";
});
$("imageMode").addEventListener("click", () => alert("تحلیل تصویر در مرحله بعدی توسعه فعال می‌شود."));
$("codeMode").addEventListener("click", () => { promptBox.value="مثل یک معلم برنامه‌نویسی، کد من را مرحله‌به‌مرحله بررسی کن: "; promptBox.focus(); });
