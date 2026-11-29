const params = new URLSearchParams(location.search);
const pinValue = params.get("pin");
let key = null;
if (params.get("review") === "1") {
  const fromLink = location.hash.slice(1);
  if (/^[\w-]{32}$/.test(fromLink)) {
    key = fromLink;
    history.replaceState(history.state, "", location.pathname + location.search);
  }
  try {
    if (key) sessionStorage.setItem("pepticity-review-key", key);
    else key = sessionStorage.getItem("pepticity-review-key");
  } catch {}
}
const hasReview = /^[\w-]{32}$/.test(key || "");
const notesUrl = "/api/notes";
const clamp = n => Math.max(0, Math.min(1, n));
const identity = /^[\w-]{1,100}$/;

if (hasReview || pinValue) {
  const host = document.createElement("div");
  host.id = "pep-review-notes";
  host.style.display = "none";
  const shadow = host.attachShadow({ mode: "open" });
  shadow.innerHTML = `
    <link rel="stylesheet" href="/assets/review-notes/notes.css">
    <div class="bar" ${hasReview ? "" : "hidden"}>
      <div class="tools">
        <button type="button" class="toggle">Add a note</button>
        <button type="button" class="section" hidden>Use this section</button>
      </div>
      <div class="notice" role="status" aria-live="polite"></div>
    </div>
    <div class="pin" aria-hidden="true" hidden></div>
    <dialog aria-labelledby="note-title">
      <form>
        <h2 id="note-title">Add a review note</h2>
        <p class="place"></p>
        <label for="note-text">What would you like to change?</label>
        <textarea id="note-text" rows="4" maxlength="1500" required></textarea>
        <p class="error" role="alert" hidden></p>
        <div class="actions">
          <button type="button" class="cancel">Cancel</button>
          <button type="submit" class="send">Send note</button>
        </div>
      </form>
    </dialog>`;
  shadow.querySelector("link").addEventListener("load", () => { host.style.display = ""; }, { once: true });
  document.body.append(host);
  const find = selector => shadow.querySelector(selector);
  const toggle = find(".toggle");
  const sectionButton = find(".section");
  const notice = find(".notice");
  const pin = find(".pin");
  const dialog = find("dialog");
  const form = find("form");
  const field = find("textarea");
  const error = find(".error");
  const send = find(".send");
  const cancel = find(".cancel");
  shadow.addEventListener("keydown", event => event.stopPropagation());
  let armed = false;
  let saving = false;
  let point = null;
  let id = null;
  let pinFrame = 0;

  function elementName(section, target) {
    if (!section) return target.closest("header, nav") ? "Navigation" : target.closest("footer") ? "Footer" : "Page";
    const heading = document.getElementById(section.getAttribute("aria-labelledby") || "")
      || section.querySelector("h1, h2, h3");
    const text = section.getAttribute("aria-label") || heading?.textContent || section.id;
    return text.replace(/\s+/g, " ").trim().slice(0, 100);
  }

  function capture(target, clientX, clientY) {
    const section = target.closest("section[id]");
    let root = target.closest("[id]");
    if (!root || !identity.test(root.id) || root === host) root = section || document.body;
    const path = [];
    for (let child = target; child && child !== root; child = child.parentElement) {
      const parent = child.parentElement;
      if (!parent) break;
      path.unshift([Array.prototype.indexOf.call(parent.children, child), child.localName]);
    }
    const rect = target.getBoundingClientRect();
    return {
      root: identity.test(root.id) ? root.id : "", section: identity.test(section?.id || "") ? section.id : "",
      label: elementName(section, target), path: path.length <= 22 ? path : [],
      x: clamp(rect.width ? (clientX - rect.left) / rect.width : .5),
      y: clamp(rect.height ? (clientY - rect.top) / rect.height : .5),
      page: clamp((scrollY + clientY) / document.documentElement.scrollHeight),
      width: innerWidth
    };
  }

  function getPosition(anchor) {
    let el = anchor.root ? document.getElementById(anchor.root) : document.body;
    for (const step of anchor.path) {
      const child = el?.children[step[0]];
      el = child?.localName === step[1] ? child : null;
    }
    const rect = el?.getBoundingClientRect();
    if (rect?.width > 0 && rect.height > 0) {
      return { left: rect.left + anchor.x * rect.width, top: rect.top + anchor.y * rect.height };
    }
    const section = anchor.section && document.getElementById(anchor.section)?.getBoundingClientRect();
    return section?.height > 0
      ? { left: section.left + section.width / 2, top: section.top + Math.min(100, section.height / 2) }
      : { left: innerWidth / 2, top: anchor.page * document.documentElement.scrollHeight - scrollY };
  }

  function drawPin() {
    cancelAnimationFrame(pinFrame);
    pinFrame = requestAnimationFrame(() => {
      if (!point) { pin.hidden = true; return; }
      const { left, top } = getPosition(point);
      pin.hidden = top < 0 || top > innerHeight || left < 0 || left > innerWidth;
      pin.style.left = `${left}px`;
      pin.style.top = `${top}px`;
    });
  }

  function activate(next) {
    armed = next;
    toggle.textContent = armed ? "Cancel selection" : "Add a note";
    sectionButton.hidden = !armed;
    notice.textContent = armed ? "Tap or click the spot you want to mark." : "";
    if (armed) {
      point = null;
      drawPin();
    }
  }

  function compose(anchor) {
    activate(false);
    point = anchor;
    id = `${Date.now()}_${crypto.randomUUID()}`;
    field.value = "";
    error.hidden = true;
    find(".place").textContent = anchor.label;
    drawPin();
    dialog.showModal();
    field.focus({ preventScroll: true });
  }

  toggle.addEventListener("click", () => activate(!armed));
  sectionButton.addEventListener("click", () => {
    const x = innerWidth / 2;
    const y = innerHeight / 2;
    const hit = document.elementFromPoint(x, y);
    compose(capture(hit?.closest("section[id]") || hit || document.body, x, y));
  });
  window.addEventListener("click", event => {
    if (!armed || event.composedPath().includes(host)) return;
    const target = event.composedPath().find(el => el instanceof Element);
    if (!target) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    const rect = target.getBoundingClientRect();
    compose(capture(target, event.detail ? event.clientX : rect.left + rect.width / 2,
      event.detail ? event.clientY : rect.top + rect.height / 2));
  }, true);
  window.addEventListener("keydown", event => {
    if (armed && event.key === "Escape") {
      event.preventDefault();
      event.stopImmediatePropagation();
      activate(false);
      toggle.focus();
    }
  }, true);

  cancel.addEventListener("click", () => dialog.close());
  dialog.addEventListener("cancel", event => { if (saving) event.preventDefault(); });
  dialog.addEventListener("close", () => {
    point = null;
    drawPin();
    toggle.focus({ preventScroll: true });
  });
  form.addEventListener("submit", async event => {
    event.preventDefault();
    const message = field.value.trim();
    if (!message || saving || !point) {
      if (!message) { error.textContent = "Type a note before sending."; error.hidden = false; }
      return;
    }
    saving = true;
    send.disabled = cancel.disabled = field.readOnly = true;
    send.textContent = "Sending…";
    error.hidden = true;
    try {
      const response = await fetch(notesUrl, {
        method: "POST",
        credentials: "omit",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
        signal: AbortSignal.timeout(15000),
        body: JSON.stringify({ id, message, anchor: point })
      });
      if (!response.ok) {
        const failure = await response.json().catch(() => null);
        throw new Error(failure?.error || "Your note could not be sent.");
      }
      const receipt = await response.json();
      if (receipt.id !== id) throw new Error("No receipt was received.");
      dialog.close();
      notice.textContent = "Note sent.";
    } catch (failure) {
      error.textContent = failure.name === "TimeoutError" ? "The request timed out. Try sending again."
        : failure.message === "Failed to fetch" ? "Couldn’t connect. Your note is here. Try again." : failure.message;
      error.hidden = false;
    } finally {
      send.disabled = cancel.disabled = field.readOnly = false;
      saving = false;
      send.textContent = "Send note";
    }
  });

  function showSavedPin() {
    if (!pinValue || pinValue.length > 3500) return;
    let saved;
    try { saved = JSON.parse(pinValue); } catch { return; }
    if (!saved || typeof saved.root !== "string" || typeof saved.section !== "string"
      || !Array.isArray(saved.path) || saved.path.length > 22
      || !saved.path.every(step => Array.isArray(step) && Number.isInteger(step[0]) && step[0] >= 0 && typeof step[1] === "string")
      || ![saved.x, saved.y, saved.page].every(n => Number.isFinite(n) && n >= 0 && n <= 1)) return;
    point = saved;
    const { top } = getPosition(saved);
    window.scrollTo({ top: scrollY + top - innerHeight * .48, behavior: "instant" });
    drawPin();
  }

  window.addEventListener("scroll", drawPin, { passive: true });
  window.addEventListener("resize", drawPin, { passive: true });
  if (document.readyState === "complete") showSavedPin();
  else window.addEventListener("load", showSavedPin, { once: true });
}
