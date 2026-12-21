/**
 * MoveiHub Interactive API Reference Sandbox Client
 */

const PRESETS = {
  search: {
    method: "GET",
    path: "/api/search?q=Interstellar&lang=en",
    body: "",
  },
  authorize: {
    method: "POST",
    path: "/api/watch/authorize",
    body: JSON.stringify({ slug: "sintel-2010", region: "ID" }, null, 2),
  },
  compare: {
    method: "GET",
    path: "/api/compare?leftId=157336&leftType=movie&rightId=27205&rightType=movie&region=ID",
    body: "",
  },
  status: {
    method: "GET",
    path: "/api/ai/status",
    body: "",
  },
};

const methodEl = document.getElementById("sandbox-method");
const pathEl = document.getElementById("sandbox-path");
const bodyWrapEl = document.getElementById("sandbox-body-wrap");
const bodyEl = document.getElementById("sandbox-body");
const runBtn = document.getElementById("sandbox-run");
const statusEl = document.getElementById("response-status");
const latencyEl = document.getElementById("response-latency");
const outputEl = document.getElementById("response-output");
const baseUrlReadout = document.getElementById("base-url-readout");

if (baseUrlReadout && window.location.origin.startsWith("http")) {
  baseUrlReadout.textContent = window.location.origin;
}

function syncBodyVisibility() {
  if (!bodyWrapEl || !methodEl) return;
  bodyWrapEl.hidden = methodEl.value !== "POST";
}

methodEl?.addEventListener("change", syncBodyVisibility);

document.querySelectorAll("[data-try]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const key = btn.getAttribute("data-try");
    const preset = key ? PRESETS[key] : null;
    if (!preset || !methodEl || !pathEl || !bodyEl) return;

    methodEl.value = preset.method;
    pathEl.value = preset.path;
    bodyEl.value = preset.body;
    syncBodyVisibility();
    document.getElementById("sandbox")?.scrollIntoView({ behavior: "smooth" });
  });
});

async function executeSandboxRequest() {
  if (!methodEl || !pathEl || !outputEl || !statusEl || !latencyEl || !runBtn) return;

  const method = methodEl.value;
  const rawPath = pathEl.value.trim();
  if (!rawPath.startsWith("/api/")) {
    statusEl.textContent = "Blocked: endpoint path must begin with /api/";
    return;
  }

  runBtn.disabled = true;
  statusEl.textContent = "Executing...";
  latencyEl.textContent = "...";
  const started = performance.now();

  try {
    const init = {
      method,
      headers: { Accept: "application/json" },
    };
    if (method === "POST" && bodyEl) {
      init.headers["Content-Type"] = "application/json";
      init.body = bodyEl.value;
    }

    const res = await fetch(rawPath, init);
    const elapsed = Math.round(performance.now() - started);
    const contentType = res.headers.get("content-type") || "";
    const payload = contentType.includes("application/json")
      ? JSON.stringify(await res.json(), null, 2)
      : await res.text();

    statusEl.textContent = `HTTP ${res.status} ${res.statusText}`;
    latencyEl.textContent = `${elapsed} ms`;
    outputEl.textContent = payload;
  } catch (err) {
    const elapsed = Math.round(performance.now() - started);
    statusEl.textContent = "Network Error";
    latencyEl.textContent = `${elapsed} ms`;
    outputEl.textContent = JSON.stringify({ error: String(err?.message || err) }, null, 2);
  } finally {
    runBtn.disabled = false;
  }
}

runBtn?.addEventListener("click", executeSandboxRequest);
syncBodyVisibility();
