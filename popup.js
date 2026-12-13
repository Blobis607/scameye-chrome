(function () {
  "use strict";

  // 1. Read the highlighted text that background.js put in the page address.
  const params = new URLSearchParams(location.search);
  const text = (params.get("text") || "").trim();

  const LABELS = {
    scam: "Likely scam",
    suspicious: "Suspicious",
    safe: "No common scam signs",
    none: "Nothing to check"
  };
  const CONFIDENCE = {
    high: "High confidence",
    medium: "Medium confidence",
    low: "Low confidence"
  };

  // 2. A small helper that builds an element and fills it with plain text.
  // textContent shows words as words and never runs them as code, so a scam
  // message that contains <script> can't do anything inside our window.
  function add(parent, tag, className, content) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    node.textContent = content;
    parent.appendChild(node);
    return node;
  }

  const verdictBox = document.getElementById("verdict");
  document.getElementById("message").textContent = text || "No text received.";

  // 3. Nothing highlighted: show a friendly note and stop.
  if (!text) {
    verdictBox.dataset.verdict = "none";
    document.getElementById("verdict-label").textContent = LABELS.none;
    document.getElementById("explanation").textContent =
      "Highlight some text, right-click, and try again.";
    return;
  }

  // 4. Run the SAME rules as the ScamEye website.
  const result = window.ScamEyeRules.check(text);

  verdictBox.dataset.verdict = result.verdict;
  document.getElementById("verdict-label").textContent = LABELS[result.verdict] || result.verdict;
  document.getElementById("verdict-confidence").textContent = CONFIDENCE[result.confidence] || "";
  document.getElementById("explanation").textContent = result.explanation_en;

  // 5. Red flags: the exact words found, and why they matter.
  if (result.red_flags.length > 0) {
    const list = document.getElementById("flag-list");
    result.red_flags.forEach(function (flag) {
      const item = document.createElement("li");
      add(item, "span", "flag-text", "“" + flag.text + "”");
      add(item, "span", "flag-reason", flag.reason);
      list.appendChild(item);
    });
    document.getElementById("flags").hidden = false;
  }

  // 5b. Buttons: English / Pidgin switch, and "Copy warning".
  let pidgin = false;
  const langBtn = document.getElementById("lang-btn");
  langBtn.addEventListener("click", function () {
    pidgin = !pidgin;
    document.getElementById("explanation").textContent =
      pidgin ? result.explanation_pcm : result.explanation_en;
    langBtn.textContent = pidgin ? "Read in English" : "Read in Pidgin";
    langBtn.setAttribute("aria-pressed", String(pidgin));
  });

  // The warning is short and never includes the scam message itself,
  // so sharing it can't spread the scammer's link.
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

  const copyStatus = document.getElementById("copy-status");
  document.getElementById("copy-btn").addEventListener("click", function () {
    const warning = buildWarning();
    navigator.clipboard.writeText(warning).then(function () {
      copyStatus.textContent = "Copied. Paste it in WhatsApp to warn your friends and family.";
    }).catch(function () {
      copyStatus.textContent = "Couldn't copy automatically. Please try again.";
    });
  });

  document.getElementById("actions").hidden = false;

  // 6. Next steps.
  if (result.next_steps.length > 0) {
    const list = document.getElementById("step-list");
    result.next_steps.forEach(function (step) {
      add(list, "li", "", step);
    });
    document.getElementById("steps").hidden = false;
  }
})();
