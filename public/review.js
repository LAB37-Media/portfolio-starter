// Loaded only on /edit. A link fragment stays in the browser until we exchange it for a cookie.
const find = (selector) => document.querySelector(selector);
function takeFragment() {
  const fragment = location.hash.slice(1);
  if (/^[a-f0-9]{64}$/.test(fragment)) history.replaceState(null, "", location.pathname);
  return fragment;
}

async function api(data) {
  const response = await fetch(
    "/edit/api",
    data
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        }
      : {},
  );
  if (response.status === 401)
    throw new Error(
      data?.action === "login"
        ? "That link or code didn’t work. Check that you copied the whole thing."
        : "Your session has expired. Open your private link again.",
    );
  if (response.status === 429) throw new Error("Wait a minute and try again.");
  if (!response.ok) throw new Error("Couldn’t reach the comments. Try again.");
  return response.json();
}

function login(form) {
  const button = form.querySelector("button");
  const input = find("#review-code");
  const alert = form.querySelector("[role=alert]");
  async function submit(code) {
    button.disabled = true;
    try {
      await api({ action: "login", code });
      location.reload();
    } catch (error) {
      alert.textContent = error.message;
      button.disabled = false;
    }
  }
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    submit(input.value.trim().split("#").pop());
  });
  function openInvitation() {
    const code = takeFragment();
    if (/^[a-f0-9]{64}$/.test(code)) submit(code);
  }
  window.addEventListener("hashchange", openInvitation);
  openInvitation();
}

function review() {
  const fragment = takeFragment();
  window.addEventListener("hashchange", takeFragment);
  const path = location.pathname.slice(5) || "/";
  const tip = find("#review-tip");
  const compose = find("#review-compose");
  const save = compose.querySelector(".review-primary");
  const inbox = find("#review-inbox");
  const here = find("#review-here");
  const all = find("#review-all");
  const done = find("#review-done");
  const note = find("#review-note");
  const hero = find("[data-hero-video]")?.closest("section");
  const heroPoster = hero?.querySelector("img");
  const selector = "h1,h2,h3,h4,p,dt,dd,figcaption,blockquote,label,legend,img,video,button,a,input,textarea";
  const targets = [...document.querySelectorAll(selector)].filter(
    (el) => !el.closest("#review, [data-gallery], [aria-hidden=true]"),
  );
  // The decorative wall repeats its images. Keep a single reference per photograph, even when
  // the reviewer picks the second copy. Append to preserve the indexes of the page's text.
  const wall = new Map();
  for (const img of document.querySelectorAll("[data-drift] img")) {
    if (!wall.has(img.src)) wall.set(img.src, img);
  }
  targets.push(...wall.values());
  let items = [];
  let currentPage = true;
  let picking = false;
  let highlighted;
  let selection;
  let timer;
  let latestRefresh = 0;

  function message(text, duration = 0, image = null) {
    clearTimeout(timer);
    tip.textContent = text;
    if (image) {
      const thumb = new Image(72, 72);
      thumb.alt = "";
      thumb.src = image.currentSrc || image.src;
      tip.prepend(thumb);
    }
    tip.hidden = !text;
    if (duration) timer = setTimeout(() => message(""), duration);
  }

  function mark(el) {
    highlighted?.classList.remove("review-mark");
    highlighted = el?.closest("[data-film]") ?? (el === heroPoster ? hero : el);
    highlighted?.classList.add("review-mark");
  }

  function pick(on) {
    picking = on;
    mark(null);
    find("#review-default").hidden = on;
    find("#review-picking").hidden = !on;
    document.body.classList.toggle("review-picking", on);
    message(on ? "Tap the text, photo or film you want to comment on." : "");
  }

  function caption(el) {
    if (!el) return "Whole page";
    if (el === heroPoster) return "Homepage photo and background film";
    if (el.closest("[data-drift]")) return `Archive · photo ${[...wall.keys()].indexOf(el.src) + 1}`;
    const text =
      el.getAttribute("alt") ||
      el.getAttribute("aria-label") ||
      el.querySelector("svg[aria-label]")?.getAttribute("aria-label") ||
      el.textContent.trim() ||
      el.closest("a,figure")?.textContent.trim() ||
      el.labels?.[0]?.textContent.trim() ||
      (el.matches("video") ? "Film" : "Photo");
    return text.trim().replace(/\s+/g, " ").slice(0, 180);
  }

  function start(el) {
    pick(false);
    mark(el);
    const ref = el?.closest("[data-drift]") ? wall.get(el.src) : el;
    selection = { path, target: targets.indexOf(ref), quote: caption(el) };
    find("#review-quote").textContent = selection.quote;
    const preview = find("#review-preview");
    preview.hidden = !(el instanceof HTMLImageElement);
    if (!preview.hidden) preview.src = el.currentSrc || el.src;
    else preview.removeAttribute("src");
    compose.querySelector("[role=alert]").textContent = "";
    save.disabled = false;
    note.readOnly = false;
    note.value = "";
    compose.showModal();
    note.focus();
  }

  function targetFor(event) {
    const origin = event.target;
    const poster = origin.closest("[data-film]")?.querySelector("img");
    if (poster) return poster;
    const target = origin.closest(selector);
    if (!target && hero?.contains(origin)) return heroPoster;
    if (target?.closest("[data-drift]") && wall.has(target.src)) return target;
    if (target?.matches("figcaption[aria-hidden]")) return target.closest("figure")?.querySelector("img");
    return targets.includes(target) ? target : null;
  }

  find("#review-pick").onclick = () => pick(true);
  find("#review-cancel").onclick = () => pick(false);
  find("#review-page").onclick = () => start(null);
  document.addEventListener("keydown", (event) => {
    if (picking && event.key === "Escape") pick(false);
  });
  document.addEventListener("pointerover", (event) => {
    if (picking) mark(targetFor(event));
  });
  document.addEventListener(
    "click",
    (event) => {
      if (!picking || event.target.closest("#review")) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      const el = targetFor(event);
      if (el) start(el);
    },
    true,
  );
  // Never send a lead from a review page.
  document.addEventListener(
    "submit",
    (event) => {
      if (!event.target.matches("[data-review-contact]")) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      message("The contact form is disabled in review mode.", 4500);
    },
    true,
  );

  for (const button of document.querySelectorAll("#review [data-close]")) {
    button.onclick = () => button.closest("dialog").close();
  }
  compose.onclose = () => mark(null);
  find("#review-form").onsubmit = async (event) => {
    event.preventDefault();
    const alert = compose.querySelector("[role=alert]");
    if (!note.value.trim()) {
      alert.textContent = "Write a comment first.";
      return;
    }
    const draft = selection;
    save.disabled = true;
    note.readOnly = true;
    try {
      await api({ action: "comment", ...draft, note: note.value.trim() });
      if (selection === draft) {
        compose.close();
        message("Comment saved.", 3000);
      }
      refresh();
    } catch (error) {
      if (selection === draft) alert.textContent = error.message;
    } finally {
      if (selection === draft) {
        save.disabled = false;
        note.readOnly = false;
      }
    }
  };

  // Older comments store Swedish descriptions for targets without page text.
  function matchesQuote(el, quote) {
    const current = caption(el);
    if (current === quote) return true;
    if (el === heroPoster) return quote === "Startbild och bakgrundsfilm";
    if (el.closest("[data-drift]")) return quote === current.replace("Archive · photo ", "Bildarkiv · bild ");
    return el.matches("img") && current === "Photo" && quote === "Bild";
  }

  function show(item) {
    inbox.close();
    if (item.path !== path) {
      location.assign(`/edit${item.path === "/" ? "" : item.path}#note-${item.id}`);
      return;
    }
    const target = targets[item.target];
    const el =
      item.target < 0
        ? null
        : target && matchesQuote(target, item.quote)
          ? target
          : targets.find((node) => matchesQuote(node, item.quote));
    // The chosen frame can be offscreen as the archive moves, or in a desktop-only column.
    const drift = el?.closest("[data-drift]");
    if (el) {
      (drift ?? el).scrollIntoView({ block: "center" });
      mark(drift ?? el);
      const selected = highlighted;
      setTimeout(() => {
        if (highlighted === selected && !compose.open && !picking) mark(null);
      }, 4500);
    } else {
      window.scrollTo(0, 0);
    }
    message(item.note, 5500, drift ? el : null);
  }

  function element(tag, text) {
    const node = document.createElement(tag);
    node.textContent = text;
    return node;
  }

  function render(item) {
    const article = document.createElement("article");
    const stamp = new Date(item.created).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
    const page = item.path.split("/").pop().replaceAll("-", " ");
    const name = page === "" || page === "en" ? "Home" : page.charAt(0).toUpperCase() + page.slice(1);
    const english = item.path === "/en" || item.path.startsWith("/en/");
    const pageNames = {
      "/om": "About",
      "/foto": "Photography",
      "/film": "Motion",
      "/kontakt": "Contact",
      "/arbeten": "Work",
      "/priser": "Pricing",
    };
    const label = `${pageNames[item.path] ?? name} (${english ? "EN" : "SV"})`;
    article.append(
      element("small", `${label} · ${stamp}`),
      element("blockquote", item.quote),
      element("p", item.note),
    );
    const jump = element("button", "Show on page");
    jump.onclick = () => show(item);
    const resolve = element("button", item.resolved ? "Reopen" : "Resolve");
    resolve.onclick = async () => {
      resolve.disabled = true;
      try {
        await api({ action: "resolve", id: item.id, resolved: !item.resolved });
        await refresh();
      } catch (error) {
        inbox.querySelector("[role=alert]").textContent = error.message;
      } finally {
        resolve.disabled = false;
      }
    };
    article.append(jump, resolve);
    return article;
  }

  function renderInbox() {
    const pending = items.filter((item) => !item.resolved);
    const local = pending.filter((item) => item.path === path);
    const visible = currentPage ? local : pending;
    const resolved = items.filter((item) => item.resolved && (!currentPage || item.path === path));
    find("#review-count").textContent = pending.length;
    here.querySelector("span").textContent = local.length;
    all.querySelector("span").textContent = pending.length;
    here.setAttribute("aria-pressed", String(currentPage));
    all.setAttribute("aria-pressed", String(!currentPage));
    const list = find("#review-items");
    list.replaceChildren(...visible.map(render));
    if (!visible.length) {
      const empty = resolved.length
        ? "All comments resolved."
        : currentPage && items.length
          ? "No comments on this page. Select All pages to see the rest."
          : "No comments yet. Select Comment, then tap what you want to change.";
      list.append(element("p", empty));
    }
    done.hidden = !resolved.length;
    done.querySelector("summary span").textContent = resolved.length;
    done.querySelector("div").replaceChildren(...resolved.map(render));
  }
  function chooseScope(event) {
    currentPage = event.currentTarget === here;
    done.open = false;
    renderInbox();
  }
  here.onclick = chooseScope;
  all.onclick = chooseScope;
  async function refresh(jump = false) {
    const revision = ++latestRefresh;
    const alert = inbox.querySelector("[role=alert]");
    alert.textContent = "";
    try {
      const result = await api();
      if (revision !== latestRefresh) return;
      items = result;
      renderInbox();
      if (jump && fragment.startsWith("note-")) {
        const item = items.find((item) => fragment === `note-${item.id}`);
        history.replaceState(null, "", location.pathname);
        if (item) show(item);
      }
    } catch (error) {
      if (revision === latestRefresh) alert.textContent = error.message;
    }
  }
  find("#review-list").onclick = () => {
    inbox.showModal();
    refresh();
  };
  find("#review-logout").onclick = async () => {
    try {
      await api({ action: "logout" });
      location.replace("/edit");
    } catch (error) {
      inbox.querySelector("[role=alert]").textContent = error.message;
    }
  };
  refresh(true);
}

const form = find("#review-login");
if (form) login(form);
else review();
