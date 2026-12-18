(function () {
  "use strict";

  const MAX_CHARS = 2000; // same cap as the website and the extension

  const LABELS = {
    scam: "Likely scam",
    suspicious: "Suspicious",
    safe: "No common scam signs"
  };
  const CONFIDENCE = {
    high: "High confidence",
    medium: "Medium confidence",
    low: "Low confidence"
  };

  const $ = function (id) { return document.getElementById(id); };
  const input = $("message-input");
  let result = null;
  let pidgin = false;

  // Build an element filled with plain text. textContent never runs code,
  // so a scam message that contains <script> can't do anything here.
  function add(parent, tag, className, content) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    node.textContent = content;
    parent.appendChild(node);
    return node;
  }

  function showResult(text) {
    result = window.ScamEyeRules.check(text);
    pidgin = false;

    $("verdict").dataset.verdict = result.verdict;
    $("verdict-label").textContent = LABELS[result.verdict] || result.verdict;
    $("verdict-confidence").textContent = CONFIDENCE[result.confidence] || "";
    $("explanation").textContent = result.explanation_en;
    $("lang-btn").textContent = "Read in Pidgin";
    $("lang-btn").setAttribute("aria-pressed", "false");
    $("copy-status").textContent = "";

    const flagList = $("flag-list");
    flagList.replaceChildren();
    result.red_flags.forEach(function (flag) {
      const item = document.createElement("li");
      add(item, "span", "flag-text", "\u201C" + flag.text + "\u201D");
      add(item, "span", "flag-reason", flag.reason);
      flagList.appendChild(item);
    });
    $("flags").hidden = result.red_flags.length === 0;

    const stepList = $("step-list");
    stepList.replaceChildren();
    result.next_steps.forEach(function (step) { add(stepList, "li", "", step); });
    $("steps").hidden = result.next_steps.length === 0;

    $("intro").hidden = true;
    $("result").hidden = false;
    window.scrollTo(0, 0);
  }

  function check() {
    const text = input.value.trim().slice(0, MAX_CHARS);
    if (!text) {
      $("input-error").textContent = "Paste or share a message first.";
      input.focus();
      return;
    }
    $("input-error").textContent = "";
    showResult(text);
  }

  // The warning never includes the scam message or its link,
  // so sharing it can't spread the scam.
  function buildWarning() {
    const head = {
      scam: "⚠️ ScamEye warning: this message looks like a SCAM.",
      suspicious: "⚠️ ScamEye warning: this message looks SUSPICIOUS.",
      safe: "ScamEye found no common scam signs in this message, but stay alert."
    }[result.verdict];
    const lines = [head];
    const flags = result.red_flags.slice(0, 3);
    if (flags.length) {
      lines.push("Red flags:");
      flags.forEach(function (f) { lines.push("• " + f.reason); });
    }
    if (result.next_steps.length) lines.push("What to do: " + result.next_steps[0]);
    lines.push("Checked with ScamEye: https://scameye.vercel.app");
    return lines.join("\n");
  }

  $("check-btn").addEventListener("click", check);
  input.addEventListener("input", function () { $("input-error").textContent = ""; });

  $("lang-btn").addEventListener("click", function () {
    pidgin = !pidgin;
    $("explanation").textContent = pidgin ? result.explanation_pcm : result.explanation_en;
    this.textContent = pidgin ? "Read in English" : "Read in Pidgin";
    this.setAttribute("aria-pressed", String(pidgin));
  });

  // On phones, open the share sheet (WhatsApp, SMS...). Otherwise copy.
  $("copy-btn").addEventListener("click", function () {
    const warning = buildWarning();
    const status = $("copy-status");
    if (navigator.share) {
      navigator.share({ text: warning }).catch(function () { /* user closed the share sheet */ });
      return;
    }
    navigator.clipboard.writeText(warning).then(function () {
      status.textContent = "Copied. Paste it in WhatsApp to warn your friends and family.";
    }).catch(function () {
      status.textContent = "Couldn't copy automatically. Please try again.";
    });
  });

  $("again-btn").addEventListener("click", function () {
    input.value = "";
    $("result").hidden = true;
    $("intro").hidden = false;
    input.focus();
  });

  // Text shared from another app arrives in the address (Web Share Target).
  // Apps put it in different fields, so join whatever came, without repeats.
  const params = new URLSearchParams(location.search);
  const parts = [];
  ["title", "text", "url"].forEach(function (key) {
    const value = (params.get(key) || "").trim();
    if (value && !parts.some(function (p) { return p.indexOf(value) !== -1; })) parts.push(value);
  });
  if (parts.length) {
    input.value = parts.join("\n").slice(0, MAX_CHARS);
    // Remove the message from the address bar and history.
    history.replaceState(null, "", location.pathname);
    showResult(input.value.trim());
  }

  // Works offline after the first visit.
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js").catch(function () { /* still works online */ });
  }
})();
