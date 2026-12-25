// The static demo has no server or shared inbox. Each tab owns its own notes.
const key = "phase.demo.notes";
let notes = [];
try {
  notes = JSON.parse(sessionStorage.getItem(key) || "[]");
  if (!Array.isArray(notes)) notes = [];
} catch {
  // Storage may be disabled. Keep the walkthrough usable in memory.
}

async function localNotes(data) {
  if (!data) return notes;
  if (data.action === "comment") {
    notes.unshift({ ...data, id: crypto.randomUUID(), created: Date.now(), resolved: false });
  } else if (data.action === "resolve") {
    const item = notes.find((item) => item.id === data.id);
    if (item) item.resolved = data.resolved;
  } else if (data.action === "logout") {
    notes = [];
  }
  try {
    if (notes.length) sessionStorage.setItem(key, JSON.stringify(notes));
    else sessionStorage.removeItem(key);
  } catch {
    // Nothing is sent if storage fails.
  }
}

const tools = document.querySelector("#phase-tools");
const url = new URL(location.href);
async function enterReview() {
  const { review } = await import("./review-ui.js");
  tools.remove();
  document.querySelector("[data-demo-entry]")?.closest("li")?.remove();
  document.body.append(document.querySelector("#phase-panel").content.cloneNode(true));
  document.querySelector("#review-notice").textContent =
    "Demo only. Your note stays in this tab and is never sent.";
  const reset = document.querySelector("#review-logout");
  reset.textContent = "Clear demo notes and exit";
  const exit = document.createElement("button");
  exit.textContent = "Exit";
  exit.onclick = () => {
    url.searchParams.delete("review");
    url.hash = "";
    location.assign(url);
  };
  document.querySelector("#review-default").append(exit);
  for (const link of document.querySelectorAll('a[href^="/"]')) {
    if (link.origin !== location.origin || /\.[a-z0-9]+$/i.test(link.pathname)) continue;
    const dest = new URL(link.href);
    dest.searchParams.set("review", "1");
    link.setAttribute("href", dest.pathname + dest.search + dest.hash);
  }
  review(localNotes, true);
  document.querySelector("#review-pick").focus({ preventScroll: true });
}

if (url.searchParams.get("review") === "1") {
  await enterReview();
} else {
  for (const link of document.querySelectorAll('a[href="?review=1"]')) {
    link.addEventListener(
      "click",
      async (event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        url.searchParams.set("review", "1");
        history.replaceState(null, "", url);
        await enterReview();
      },
      { once: true },
    );
  }
  tools.querySelector("button").onclick = () => {
    tools.hidden = true;
    try {
      sessionStorage.setItem("phase.hideTools", "1");
    } catch {}
  };
  try {
    tools.hidden = sessionStorage.getItem("phase.hideTools") === "1";
  } catch {}
}
