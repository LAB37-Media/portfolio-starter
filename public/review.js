// Only private review uses the authenticated API.
import { review, takeFragment } from "./review-ui.js";

const find = (selector) => document.querySelector(selector);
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

const form = find("#review-login");
if (form) login(form);
else review(api);
