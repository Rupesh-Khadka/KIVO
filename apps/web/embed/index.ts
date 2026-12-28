/**
 * The script customers paste into their site (PRD W-1). It adds the widget
 * iframe and the launcher bubble, and nothing else runs on their page. Built
 * by esbuild to `public/embed.js`, so it only imports types.
 */
import type {
  EmbedToWidgetMessage,
  WidgetToEmbedMessage,
} from "@kivo/shared/widget";

const LOAD_WARNING_MS = 20_000;

// Inside a shadow root, so the page's styles and ours never meet.
const STYLES = `
:host { all: initial; }
.frame, .launcher { position: fixed; z-index: 2147483000; border: 0; }
.launcher {
  bottom: 20px; right: 20px; width: 56px; height: 56px; padding: 0;
  display: grid; place-items: center; border-radius: 50%; cursor: pointer;
  background: var(--accent); color: #fff;
  box-shadow: 0 8px 28px -6px rgb(0 0 0 / 0.4);
  transition: transform 0.2s ease;
}
.launcher:hover { transform: scale(1.05); }
.launcher:focus-visible { outline: 3px solid var(--accent); outline-offset: 3px; }
.launcher svg { width: 26px; height: 26px; grid-area: 1 / 1; }
.launcher .close, .open .launcher .chat { display: none; }
.open .launcher .close { display: block; }
.unread {
  position: absolute; top: -4px; right: -4px; min-width: 20px; height: 20px;
  box-sizing: border-box; padding: 0 5px; border-radius: 10px;
  background: #dc2626; color: #fff; box-shadow: 0 0 0 2px #fff;
  font: 600 12px/20px system-ui, sans-serif; text-align: center;
}
.unread:empty { display: none; }
.frame {
  bottom: 92px; right: 20px; width: 400px; height: min(680px, calc(100vh - 112px));
  max-width: calc(100vw - 40px); border-radius: 14px; background: transparent;
  box-shadow: 0 20px 60px -12px rgb(0 0 0 / 0.35), 0 0 0 1px rgb(0 0 0 / 0.08);
  opacity: 0; pointer-events: none; transform: translateY(12px);
  transition: opacity 0.2s, transform 0.28s cubic-bezier(0.16, 1, 0.3, 1);
}
.open .frame { opacity: 1; pointer-events: auto; transform: none; }
.left .launcher, .left .frame { right: auto; left: 20px; }
@media (max-width: 480px) {
  .frame, .left .frame {
    inset: 0; width: 100%; height: 100%; max-width: none; border-radius: 0;
  }
  .open .launcher { display: none; }
}
@media (prefers-reduced-motion: reduce) {
  .frame, .launcher { transition: none; }
}`;

const icon = (name: string, path: string) =>
  `<svg class="${name}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`;
const ICONS =
  icon(
    "chat",
    "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z",
  ) + icon("close", "m6 9 6 6 6-6");

function start(script: HTMLScriptElement, workspaceId: string) {
  const origin = new URL(script.src).origin;
  const url = new URL(`/widget/${encodeURIComponent(workspaceId)}`, origin);
  url.searchParams.set("host", location.hostname);
  if (document.referrer) url.searchParams.set("referrer", document.referrer);

  const host = document.createElement("div");
  host.id = "kivo-widget";
  const shadow = host.attachShadow({ mode: "open" });
  // A constructed stylesheet works even where the page forbids inline styles.
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(STYLES);
  shadow.adoptedStyleSheets = [sheet];

  const root = document.createElement("div");
  const frame = document.createElement("iframe");
  frame.className = "frame";
  frame.title = "Chat";
  frame.src = url.href;
  frame.inert = true;
  const launcher = document.createElement("button");
  launcher.type = "button";
  launcher.className = "launcher";
  launcher.innerHTML = ICONS;
  const unread = document.createElement("span");
  unread.className = "unread";
  launcher.append(unread);
  root.append(frame);
  shadow.append(root);
  document.body.append(host);

  let open = false;
  let unreadCount = 0;

  const send = (message: EmbedToWidgetMessage) =>
    frame.contentWindow?.postMessage(message, origin);

  function render() {
    root.classList.toggle("open", open);
    // Transparent and inert while closed, not `visibility: hidden`: Chrome
    // pauses hidden cross-site frames, and the widget would never start.
    frame.inert = !open;
    unread.textContent =
      open || !unreadCount ? "" : unreadCount > 9 ? "9+" : String(unreadCount);
    launcher.setAttribute("aria-expanded", String(open));
    launcher.setAttribute(
      "aria-label",
      open
        ? "Close chat"
        : unreadCount
          ? `Open chat, ${unreadCount} unread`
          : "Open chat",
    );
  }

  function setOpen(next: boolean) {
    open = next;
    render();
    if (open) {
      frame.focus();
      send({ type: "kivo:open", page: location.href });
    } else {
      launcher.focus();
      send({ type: "kivo:closed" });
    }
  }
  launcher.addEventListener("click", () => setOpen(!open));

  // Browsers don't tell the page why a frame was refused, so say it here.
  const warning = setTimeout(() => {
    console.warn(
      `[KIVO] The chat widget didn't load. Check that "${location.hostname}" is one of the allowed domains in your KIVO widget settings.`,
    );
  }, LOAD_WARNING_MS);

  addEventListener("message", (event: MessageEvent<WidgetToEmbedMessage>) => {
    if (event.source !== frame.contentWindow || event.origin !== origin) return;
    const message = event.data;
    if (message.type === "kivo:ready") {
      // The launcher waits for this, so a refused widget shows nothing.
      clearTimeout(warning);
      root.style.setProperty("--accent", message.accent);
      root.classList.toggle("left", message.position === "bottom-left");
      if (!launcher.isConnected) root.append(launcher);
    } else if (message.type === "kivo:unread") {
      unreadCount = message.count;
      render();
    } else if (message.type === "kivo:close") {
      setOpen(false);
    }
  });
  render();
}

(() => {
  const script =
    (document.currentScript as HTMLScriptElement | null) ??
    document.querySelector<HTMLScriptElement>("script[data-workspace]");
  const workspaceId = script?.dataset.workspace;
  if (!script || !workspaceId) {
    console.warn("[KIVO] The snippet is missing its data-workspace attribute.");
    return;
  }
  if (location.protocol === "file:") {
    console.warn(
      "[KIVO] The chat widget can't run on a page opened as a file. Open the page through a web server, for example: npx serve",
    );
    return;
  }
  // The snippet may be on the page twice; one widget is enough.
  if (document.documentElement.dataset.kivo) return;
  document.documentElement.dataset.kivo = "loaded";
  if (document.body) start(script, workspaceId);
  else
    addEventListener("DOMContentLoaded", () => start(script, workspaceId), {
      once: true,
    });
})();
