const $ = (id) => document.getElementById(id);
const key = "relay";
const host = /(^|\.)carlosrcardoza\.uk$/.test(location.hostname);
function preference() {
  return host
    ? document.cookie.split("; ").includes("cc_lang=es")
    : localStorage.getItem("cc_lang") === "es";
}
let es = preference();
const t = (en, sp) => (es ? sp : en);
const esc = (x) =>
  String(x)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const money = (n) =>
  new Intl.NumberFormat(es ? "es-US" : "en-US", {
    style: "currency",
    currency: "USD",
  }).format(n / 100);
const btn = (action, label, value = "", alt = false) =>
  `<button type="button" data-action="${action}" data-id="${esc(value)}" class="${alt ? "alt" : ""}">${label}</button>`;
const notice = (text) => ($("notice").textContent = text);
function show() {
  document.documentElement.lang = es ? "es" : "en";
  $("lang").textContent = t("Español", "English");
  $("tag").textContent = t("Live chat", "Chat en vivo");
  $("intro").textContent = t(
    "Share a room link and chat across devices.",
    "Comparte una sala y conversa entre dispositivos.",
  );
  $("note").textContent = t(
    "Portfolio demo · Use fictional data only.",
    "Demo del portafolio · Usa solo datos ficticios.",
  );
  notice("");
  const drafts = [...document.querySelectorAll("input,select")]
    .filter((e) => e.id && e.type !== "file")
    .map((e) => [e.id, e.value]);
  render();
  for (const [id, value] of drafts) if ($(id)) $(id).value = value;
}
$("lang").onclick = () => {
  es = !es;
  const lang = t("en", "es");
  if (host)
    document.cookie =
      "cc_lang=" +
      lang +
      "; Domain=carlosrcardoza.uk; Path=/; Max-Age=31536000; Secure; SameSite=Lax";
  else localStorage.setItem("cc_lang", lang);
  show();
};
window.addEventListener("focus", () => {
  if (es !== preference()) {
    es = preference();
    show();
  }
});
function failure() {
  notice(
    t(
      "Could not complete this action. Check inputs or try again later.",
      "No se pudo completar la acción. Revisa los datos o vuelve a intentarlo.",
    ),
  );
}
$("stage").addEventListener("click", async (e) => {
  const b = e.target.closest("[data-action]");
  if (!b) return;
  notice("");
  try {
    await action(b.dataset.action, b.dataset.id);
  } catch {
    failure();
  }
});
$("stage").addEventListener("submit", async (e) => {
  e.preventDefault();
  notice("");
  const b = e.target.querySelector("button:not([type=button])");
  if (b) b.disabled = true;
  try {
    await action(e.target.dataset.form, new FormData(e.target));
  } catch {
    failure();
  } finally {
    if (b) b.disabled = false;
  }
});
async function api(token, method = "GET", value, offset = 0) {
  const response = await fetch("events", {
    method,
    headers: { "X-Room": token, "X-Offset": String(offset) },
    body: JSON.stringify(value),
  });
  if (!response.ok) throw Error("Room unavailable");
  const body = await response.text();
  return body
    .trim()
    .split("\n")
    .filter(Boolean)
    .map((line) => JSON.parse(line));
}
const room = /^#[a-f0-9-]{36}$/.test(location.hash)
  ? location.hash.slice(1)
  : crypto.randomUUID();
history.replaceState(null, "", "#" + room);
window.addEventListener("hashchange", () => location.reload());
const events = [];
let polling = false;
async function sync() {
  if (polling || document.hidden) return;
  polling = true;
  try {
    const batch = await api(room, "GET", undefined, events.length);
    if (batch.length) {
      events.push(...batch);
      paint();
    }
  } catch {
    failure();
  } finally {
    polling = false;
  }
}
async function send(row) {
  await api(room, "POST", row);
  await sync();
}
function controls() {
  return `<div class="line"><p>${t("Anyone with the link can contribute. Room lasts 30 min from first post.", "Quien tenga el enlace puede participar. Sala de 30 min desde el primer envío.")}</p>${btn("copy", t("Copy invite", "Copiar invitación"))}${btn("new", t("New room", "Nueva sala"), "", true)}</div>`;
}
async function invite(a) {
  if (a === "new") location.hash = crypto.randomUUID();
  if (a === "copy") {
    try {
      await navigator.clipboard.writeText(location.href);
      notice(t("Link copied", "Enlace copiado"));
    } catch {
      notice(location.href);
    }
  }
}
function render() {
  $("stage").innerHTML =
    controls() +
    `<section><div id="feed" role="log"></div><form data-form="send"><label class="control" for="nick"><span>${t("Your name","Tu nombre")}</span><input name="nick" id="nick" value="Alex" maxlength="24" required></label><label class="control" for="message"><span>${t("Message","Mensaje")}</span><input name="message" id="message" maxlength="400" placeholder="${t("Your message", "Tu mensaje")}" required></label><button>${t("Send", "Enviar")}</button></form></section>`;
  paint();
}
function paint() {
  const feed = $("feed");
  feed.innerHTML =
    events
      .filter((e) => typeof e?.text === "string" && typeof e.nick === "string")
      .map((e) => `<p><strong>${esc(e.nick)}</strong> · ${esc(e.text)}</p>`)
      .join("") || t("Start the conversation", "Inicia la conversación");
  feed.scrollTop = feed.scrollHeight;
}
async function action(a, d) {
  if (a !== "send") return invite(a);
  if (!d.get("message").trim()) return;
  await send({ nick: d.get("nick"), text: d.get("message") });
  $("message").value = "";
}
show();
sync();
setInterval(sync, 1600);
