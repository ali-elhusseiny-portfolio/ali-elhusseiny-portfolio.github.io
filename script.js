(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const body = document.body;
  const storage = {
    get(key) { try { return localStorage.getItem(key); } catch { return null; } },
    set(key, value) { try { localStorage.setItem(key, value); } catch {} }
  };

  function setTheme(theme, persist = true) {
    const light = theme === "light";
    body.classList.toggle("light", light);
    body.classList.toggle("dark", !light);
    const toggle = $("#themeToggle");
    if (toggle) {
      toggle.textContent = light ? "☾" : "☼";
      toggle.setAttribute("aria-pressed", String(!light));
      toggle.setAttribute("aria-label", light ? "Switch to dark mode" : "Switch to light mode");
      toggle.title = light ? "Switch to dark mode" : "Switch to light mode";
    }
    const meta = $('meta[name="theme-color"]');
    if (meta) meta.content = light ? "#f6f8f3" : "#080d0a";
    const logo = $(".brand-lockup img");
    if (logo) logo.src = light ? "assets/ali-monogram.svg" : "assets/ali-monogram-dark.svg";
    if (persist) storage.set("ali-portfolio-theme", theme);
  }
  const savedTheme = storage.get("ali-portfolio-theme");
  const initialTheme = savedTheme === "light" || savedTheme === "dark"
    ? savedTheme
    : (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
  setTheme(initialTheme, false);
  $("#themeToggle")?.addEventListener("click", () => setTheme(body.classList.contains("light") ? "dark" : "light"));

  const nav = $("#navLinks");
  const menuButton = $("#menuToggle");
  function closeMenu(restore = false) {
    nav?.classList.remove("open");
    menuButton?.setAttribute("aria-expanded", "false");
    menuButton?.setAttribute("aria-label", "Open menu");
    if (menuButton) menuButton.textContent = "☰";
    if (restore) menuButton?.focus();
  }
  menuButton?.addEventListener("click", () => {
    const open = !nav?.classList.contains("open");
    nav?.classList.toggle("open", open);
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    menuButton.textContent = open ? "×" : "☰";
    if (open) nav?.querySelector("a")?.focus();
  });
  $$("#navLinks a").forEach(link => {
    const current = (location.pathname.split("/").pop() || "index.html").toLowerCase();
    const target = (link.getAttribute("href") || "").split("#")[0].toLowerCase();
    if (current === target) link.setAttribute("aria-current", "page");
    link.addEventListener("click", () => closeMenu());
  });

  $$(".filter").forEach(button => {
    button.setAttribute("aria-pressed", String(button.classList.contains("active")));
    button.addEventListener("click", () => {
      $$(".filter").forEach(item => {
        const active = item === button;
        item.classList.toggle("active", active);
        item.setAttribute("aria-pressed", String(active));
      });
      const filter = button.dataset.filter || "all";
      $$(".work-card").forEach(card => {
        const tags = (card.dataset.tags || "").split(/\s+/);
        card.classList.toggle("is-hidden", filter !== "all" && !tags.includes(filter));
      });
    });
  });

  const progress = $("#progress");
  function updateProgress() {
    if (!progress) return;
    const doc = document.documentElement;
    const max = doc.scrollHeight - innerHeight;
    progress.style.width = (max > 0 ? scrollY / max * 100 : 0) + "%";
  }
  addEventListener("scroll", updateProgress, { passive: true });
  addEventListener("resize", updateProgress);
  updateProgress();

  const journeys = {
    recruiter: {
      title: "A hiring-focused route is ready.",
      detail: "Start with the career profile, then explore product work and the thinking behind it.",
      links: [["Career & experience","about.html"],["Selected work","work.html"],["Consulting","consulting.html"]],
      prompts: ["Summarize Ali’s career progression","What leadership capabilities does Ali bring?","Show measurable product outcomes"]
    },
    peer: {
      title: "A product-design route is ready.",
      detail: "Explore fintech work, product decisions and the thinking behind selected experiences.",
      links: [["Selected work","work.html"],["Merchant financing","case-financing.html"],["AMAN experiment","case-aman.html"]],
      prompts: ["Show me fintech case studies","Tell me about the AMAN experiment","How does Ali approach product design?"]
    },
    client: {
      title: "A collaboration route is ready.",
      detail: "Review consulting focus areas and the product challenges Ali can help teams navigate.",
      links: [["Consulting services","consulting.html"],["Relevant work","work.html"],["Start a conversation","mailto:ali.elhusseiny.93@gmail.com"]],
      prompts: ["What consulting support is available?","Tell me about fintech experience","How can we discuss a project?"]
    },
    mentor: {
      title: "A mentoring route is ready.",
      detail: "Explore mentoring topics and connect through Ali’s ADPList profile.",
      links: [["Mentoring topics","mentoring.html"],["About Ali","about.html"],["ADPList profile","https://adplist.org/mentors/ali-elhusseiny"]],
      prompts: ["What topics can Ali mentor on?","Tell me about his career journey","How do I connect for mentoring?"]
    }
  };
  let selectedAudience = storage.get("ali-audience") || "";
  const concierge = $("#concierge");
  const chatInput = $("#chatInput");
  const launch = $("#conciergeLaunch");

  function bindPrompts() {
    $$("[data-prompt]").forEach(button => {
      if (button.dataset.bound === "1") return;
      button.dataset.bound = "1";
      button.addEventListener("click", () => sendQuestion(button.dataset.prompt || ""));
    });
  }
  function applyAudience(key) {
    const data = journeys[key];
    if (!data) return;
    selectedAudience = key;
    storage.set("ali-audience", key);
    $$(".audience-card").forEach(card => {
      const active = card.dataset.audience === key;
      card.classList.toggle("selected", active);
      card.setAttribute("aria-pressed", String(active));
    });
    const result = $("#audienceResult");
    if (result) {
      const label = document.createElement("span");
      label.textContent = "YOUR JOURNEY";
      const title = document.createElement("b");
      title.textContent = data.title;
      const detail = document.createElement("p");
      detail.textContent = data.detail;
      const links = document.createElement("div");
      links.className = "journey-links";
      data.links.forEach(([text, href]) => {
        const a = document.createElement("a");
        a.href = href;
        a.textContent = text + " ↗";
        links.appendChild(a);
      });
      result.replaceChildren(label, title, detail, links);
    }
    const prompts = $("#quickPrompts");
    if (prompts) {
      prompts.replaceChildren(...data.prompts.map(prompt => {
        const button = document.createElement("button");
        button.type = "button";
        button.dataset.prompt = prompt;
        button.textContent = prompt;
        return button;
      }));
    }
    const sub = $("#conciergeSub");
    if (sub) sub.textContent = "Tailored for " + ({recruiter:"hiring teams",peer:"product designers",client:"potential clients",mentor:"mentoring seekers"}[key]);
    bindPrompts();
  }
  $$(".audience-card").forEach(card => {
    card.setAttribute("aria-pressed", "false");
    card.addEventListener("click", () => applyAudience(card.dataset.audience || ""));
  });
  if (journeys[selectedAudience]) applyAudience(selectedAudience);

  function toggleChat(open, restore = false) {
    if (!concierge) return;
    concierge.classList.toggle("open", open);
    concierge.setAttribute("aria-hidden", String(!open));
    concierge.inert = !open;
    launch?.setAttribute("aria-expanded", String(open));
    if (open) setTimeout(() => chatInput?.focus(), 160);
    else if (restore) launch?.focus();
  }
  launch?.addEventListener("click", () => toggleChat(!concierge?.classList.contains("open")));
  $("#conciergeClose")?.addEventListener("click", () => toggleChat(false, true));

  let chatHistory = [];
  function addMessage(message, type) {
    const node = document.createElement("div");
    node.className = "chat-message " + type;
    node.textContent = message;
    $("#chatLog")?.appendChild(node);
    const log = $("#chatLog");
    if (log) log.scrollTop = log.scrollHeight;
    return node;
  }
  async function sendQuestion(question) {
    const message = String(question || "").trim().slice(0,1800);
    if (!message) return;
    addMessage(message, "user");
    if (chatInput) chatInput.value = "";
    const pending = addMessage("Thinking…", "bot pending");
    const submit = $("#chatForm button");
    if (submit) { submit.disabled = true; submit.setAttribute("aria-label","Sending message"); }
    const audience = ({recruiter:"recruiter",peer:"product peer",client:"prospective client",mentor:"mentoring seeker"})[selectedAudience] || "visitor";
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 30000);
    try {
      const response = await fetch("https://ali-portfolio-concierge.alidonatello.workers.dev/chat", {
        method:"POST",mode:"cors",cache:"no-store",signal:controller.signal,
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({message,audience,history:chatHistory})
      });
      const raw = await response.text();
      let data;
      try { data = raw ? JSON.parse(raw) : {}; } catch { throw new Error("Unreadable response"); }
      if (!response.ok || typeof data.answer !== "string" || !data.answer.trim()) throw new Error("Service error");
      pending.remove();
      addMessage(data.answer.trim(),"bot");
      chatHistory = [...chatHistory,{role:"user",content:message},{role:"assistant",content:data.answer.trim()}].slice(-8);
    } catch (error) {
      pending.remove();
      addMessage(error?.name === "AbortError"
        ? "The response is taking longer than expected. Please try again."
        : "I can’t reach the portfolio assistant right now. Please try again, or contact Ali at ali.elhusseiny.93@gmail.com.","bot error");
    } finally {
      clearTimeout(timer);
      if (submit) { submit.disabled = false; submit.setAttribute("aria-label","Send message"); }
    }
  }
  $("#chatForm")?.addEventListener("submit", event => {
    event.preventDefault();
    sendQuestion(chatInput?.value || "");
  });
  bindPrompts();

  document.addEventListener("keydown", event => {
    if (event.key !== "Escape") return;
    if (concierge?.classList.contains("open")) toggleChat(false,true);
    else if (nav?.classList.contains("open")) closeMenu(true);
  });
  const year = $("#year");
  if (year) year.textContent = String(new Date().getFullYear());
})();