// Zynovia AI — offline demo assistant
// This is a local rule-based demo, NOT a trained language model or ChatGPT clone.
const $ = (id) => document.getElementById(id);
const promptBox = $("prompt");
const sendBtn = $("sendBtn");
const messages = $("messages");

let chatStarted = false;
let busy = false;
let chatHistory = [];

function showChat() {
  if (!chatStarted) {
    $("welcome")?.classList.add("hidden");
    $("chatArea")?.classList.remove("hidden");
    chatStarted = true;
  }
}

function addMessage(text, who) {
  showChat();
  const row = document.createElement("div");
  row.className = `message ${who}`;

  const avatar = document.createElement("div");
  avatar.className = "msg-avatar";
  avatar.textContent = who === "user" ? "YOU" : "Z";

  const bubble = document.createElement("div");
  bubble.className = "bubble";
  bubble.textContent = text; // textContent prevents HTML injection

  row.append(avatar, bubble);
  messages.appendChild(row);
  const area = $("chatArea");
  if (area) area.scrollTop = area.scrollHeight;
  return bubble;
}

function addHistory(title) {
  const box = $("history");
  if (!box) return;
  box.querySelector(".history-empty")?.remove();
  const item = document.createElement("div");
  item.className = "history-item";
  item.textContent = title.slice(0, 55);
  box.prepend(item);
}

function localReply(input) {
  const q = input.trim().toLowerCase();

  if (/^(سلام|درود|hi\b|hello\b|hey\b)/i.test(q)) {
    return "سلام! من Zynovia AI هستم؛ نسخهٔ آزمایشی آفلاین دستیار تو. ✨\n\nمی‌توانم چند پاسخ ساده و ازپیش‌تعریف‌شده بدهم. هنوز به یک مدل زبانی واقعی متصل نیستم.";
  }
  if (q.includes("اسمت") || q.includes("نامت") || q.includes("who are you")) {
    return "من Zynovia AI هستم؛ دستیار آزمایشی پروژهٔ تو با رابط نئونی آبی و بنفش.";
  }
  if (q.includes("html")) {
    return "HTML مخفف HyperText Markup Language است؛ زبان نشانه‌گذاری برای ساختار صفحهٔ وب.\n\nمثلاً:\n<h1>سلام دنیا</h1>\n<p>این یک پاراگراف است.</p>\n\nHTML ساختار را می‌سازد؛ CSS ظاهر را طراحی می‌کند و JavaScript رفتار تعاملی را اضافه می‌کند.";
  }
  if (q.includes("css")) {
    return "CSS مخفف Cascading Style Sheets است و برای ظاهر صفحه استفاده می‌شود؛ مثل رنگ، فاصله، اندازه، چیدمان و انیمیشن.\n\nمثال:\n.card {\n  color: white;\n  background: #10152b;\n  border-radius: 12px;\n}";
  }
  if (q.includes("javascript") || q.includes("جاوااسکریپت")) {
    return "JavaScript زبان برنامه‌نویسی وب است که به صفحه رفتار می‌دهد؛ مثلاً کلیک دکمه، بررسی فرم و ارتباط با سرور.\n\nمثال:\nconst button = document.querySelector('button');\nbutton.addEventListener('click', () => {\n  alert('سلام از Zynovia!');\n});";
  }
  if (q.includes("python") || q.includes("پایتون")) {
    return "Python یک زبان برنامه‌نویسی خوانا و چندمنظوره است. برای ساخت سرور، اتوماسیون، تحلیل داده و پروژه‌های هوش مصنوعی کاربرد دارد.\n\nمثال:\nname = 'Zynovia'\nprint('Hello', name)";
  }
  if (q.includes("هوش مصنوعی") || q.includes("artificial intelligence") || q.includes("ai")) {
    return "هوش مصنوعی (Artificial Intelligence) نام کلی روش‌هایی است که به رایانه امکان انجام کارهایی مانند تشخیص الگو، فهم زبان و تولید محتوا می‌دهند.\n\nنکته: این نسخهٔ فعلی Zynovia فقط پاسخ‌های ساده و قانون‌محور دارد؛ هنوز مدل هوش مصنوعی واقعی در آن اجرا نمی‌شود.";
  }
  if (q.includes("کمک") || q.includes("راهنما") || q.includes("چه کار")) {
    return "می‌توانی این موارد را امتحان کنی:\n• HTML چیست؟\n• CSS چیست؟\n• JavaScript چیست؟\n• Python چیست؟\n• هوش مصنوعی چیست؟\n\nبرای سؤال‌های دیگر هم پیام بده؛ اگر پاسخ آماده‌ای داشته باشم نمایش می‌دهم.";
  }
  if (q.includes("ممنون") || q.includes("مرسی") || q.includes("تشکر")) {
    return "خواهش می‌کنم! هر زمان آماده بودی، سؤال بعدی‌ات را بفرست. ✨";
  }

  return "پیامت را دریافت کردم! ✨\n\nاما این نسخه هنوز مدل زبانی واقعی ندارد و فقط چند موضوع مشخص را به‌صورت آزمایشی پاسخ می‌دهد.\n\nمی‌توانی دربارهٔ HTML، CSS، JavaScript، Python یا مفهوم هوش مصنوعی سؤال کنی.\n\nبرای تبدیل Zynovia به یک دستیار واقعی، در مرحلهٔ بعد باید یک مدل مجاز را از طریق سرور امن متصل کنیم.";
}

async function sendMessage(text) {
  text = (text || "").trim();
  if (!text || busy) return;

  busy = true;
  if (sendBtn) sendBtn.disabled = true;
  promptBox.value = "";
  promptBox.style.height = "auto";

  addMessage(text, "user");
  if (chatHistory.length === 0) addHistory(text);
  chatHistory.push({ role: "user", content: text });

  const waiting = addMessage("Zynovia در حال فکر کردن است...", "assistant");
  waiting.classList.add("typing");

  // Small delay makes the demo feel like a chat interface.
  window.setTimeout(() => {
    const reply = localReply(text);
    waiting.classList.remove("typing");
    waiting.textContent = reply;
    chatHistory.push({ role: "assistant", content: reply });
    busy = false;
    if (sendBtn) sendBtn.disabled = false;
    promptBox.focus();
    const area = $("chatArea");
    if (area) area.scrollTop = area.scrollHeight;
  }, 450);
}

sendBtn?.addEventListener("click", () => sendMessage(promptBox.value));

promptBox?.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    sendMessage(promptBox.value);
  }
});

promptBox?.addEventListener("input", () => {
  promptBox.style.height = "auto";
  promptBox.style.height = Math.min(promptBox.scrollHeight, 140) + "px";
});

document.querySelectorAll(".suggestion").forEach((button) => {
  button.addEventListener("click", () => sendMessage(button.dataset.prompt || button.textContent));
});

$("newChat")?.addEventListener("click", () => {
  chatHistory = [];
  messages?.replaceChildren();
  chatStarted = false;
  $("chatArea")?.classList.add("hidden");
  $("welcome")?.classList.remove("hidden");
  promptBox.value = "";
  $("sidebar")?.classList.remove("open");
});

$("menuToggle")?.addEventListener("click", () => $("sidebar")?.classList.toggle("open"));

$("attachBtn")?.addEventListener("click", () => $("fileInput")?.click());

$("fileInput")?.addEventListener("change", (event) => {
  const file = event.target.files?.[0];
  if (file) {
    addMessage(
      `فایل انتخاب شد: ${file.name}\nدر نسخهٔ آزمایشی، محتوای فایل هنوز تحلیل نمی‌شود.`,
      "assistant"
    );
  }
  event.target.value = "";
});

$("imageMode")?.addEventListener("click", () => {
  addMessage("تحلیل تصویر هنوز در این نسخه فعال نیست. برای آن باید مدل دارای قابلیت بینایی را از طریق سرور متصل کنیم.", "assistant");
});

$("codeMode")?.addEventListener("click", () => {
  promptBox.value = "لطفاً این کد را مرحله‌به‌مرحله توضیح بده: ";
  promptBox.focus();
});
                 
