/* Deterministic matching: never relax required constraints without showing it. */
function matchBoards(catalog, req) {
  const radios = {
    wifi: /wi[ -]?fi/i,
    ble: /\bBLE\b|Bluetooth\s*(?:LE|Low Energy)/i,
    thread: /thread/i,
    zigbee: /zigbee/i,
    lora: /lora/i,
  };
  const radioNames = { wifi: "Wi-Fi", ble: "Bluetooth LE", thread: "Thread", zigbee: "Zigbee", lora: "LoRa" };
  const examined = catalog.map((b, id) => {
    const failures = [],
      checks = [],
      reasons = [];
    if (req.domain && !b.use.includes(req.domain)) failures.push("Project domain is not listed");
    else if (req.domain)
      reasons.push(
        "Cataloged for " +
          { E: "embedded projects", I: "IoT", R: "robotics", A: "AI / vision", L: "Linux" }[req.domain],
      );
    if (req.gpio > 0) {
      // gn is the numeric lower bound of the listed I/O. Approximate counts ("~16") and
      // non-GPIO outputs (PWM channels, relays, motor ports, pads) still need a datasheet check.
      const listed = String(b.g || "");
      const uncertain = !listed || /^~|PWM|motor|relay|\bin\b|pads|free|dock/i.test(listed);
      if (typeof b.gn === "number" && b.gn < req.gpio) failures.push("Too few GPIO");
      else if (!uncertain) reasons.push(listed + " listed GPIO meet your " + req.gpio + "-pin requirement");
      else
        checks.push(
          "Verify " + req.gpio + " usable digital GPIO: catalog says “" + (listed || "not listed") + "”",
        );
    }
    if (req.clock > 0 && b.mhz < req.clock) failures.push("Clock below minimum");
    else if (req.clock > 0) reasons.push(b.mhz + " MHz meets the requested clock");
    if (req.ram > 0) {
      if (b.ramk < req.ram) failures.push("RAM below minimum");
      else if (/[–/]|\d\s*-\s*\d/.test(b.ram)) checks.push("RAM varies by variant: " + b.ram);
      else reasons.push(b.ram + " listed RAM meets the requested minimum");
    }
    if (req.budget > 0 && b.p2 == null)
      checks.push("No current price found for this board; check it against your budget");
    else if (req.budget > 0 && b.p2 > req.budget) failures.push("Upper price estimate exceeds budget");
    else if (req.budget > 0) reasons.push("Entire catalog price range fits your budget");
    // Drop negations such as "(no Wi-Fi)" so they are not read as the radio being present.
    const radioText = String(b.radio || "").replace(/\bno\s+[\w-]+/gi, "");
    // Bluetooth 4.0 and later include Bluetooth Low Energy.
    const btVersion = radioText.match(/\b(?:BT|Bluetooth)\s*(\d+(?:\.\d+)?)/i);
    for (const r of req.radios) {
      const listed = radios[r].test(radioText) || (r === "ble" && btVersion && parseFloat(btVersion[1]) >= 4);
      if (listed) {
        reasons.push(radioNames[r] + " is listed");
        if (/\(|\bvia\b|\bonly\b|optional/i.test(b.radio))
          checks.push("Confirm wireless on the exact board variant: " + b.radio);
      } else if (r === "ble" && /\bBT\b|Bluetooth/i.test(radioText))
        checks.push("Bluetooth is listed without a version, so LE support is not confirmed");
      else failures.push(radioNames[r] + " is not listed");
    }
    if (/\s\/\s/.test(b.n)) checks.push("This entry groups variants; confirm the exact model");
    return { b, id, failures, checks: [...new Set(checks)], reasons };
  });
  const eligible = examined.filter((x) => !x.failures.length);
  // Boards with no current price sort after priced ones in every ranking.
  const byPrice = (a, b) =>
    (a.b.p2 == null) - (b.b.p2 == null) || (a.b.p2 ?? 0) - (b.b.p2 ?? 0) || (a.b.p ?? 0) - (b.b.p ?? 0);
  const rank = (a, b) =>
    req.priority === "clock"
      ? b.b.mhz - a.b.mhz || byPrice(a, b)
      : req.priority === "ram"
        ? b.b.ramk - a.b.ramk || byPrice(a, b)
        : byPrice(a, b);
  const matches = eligible.filter((x) => !x.checks.length).sort(rank);
  const conditional = eligible.filter((x) => x.checks.length).sort(rank);
  return { matches, conditional, total: catalog.length, excluded: catalog.length - eligible.length };
}

/* ---- Chat-style assistant: one question at a time, built from the same matcher above. ---- */
const chat = document.getElementById("advisor-chat");

const DOMAIN_OPTIONS = [
  { label: "Embedded / learning", value: "E" },
  { label: "IoT / connected sensors", value: "I" },
  { label: "Robotics / motion", value: "R" },
  { label: "AI / computer vision", value: "A" },
  { label: "Linux / general computing", value: "L" },
  { label: "Any domain", value: "" },
];
const GPIO_OPTIONS = [
  { label: "Not sure / no requirement", value: 0 },
  { label: "8 or more", value: 8 },
  { label: "16 or more", value: 16 },
  { label: "20 or more", value: 20 },
  { label: "32 or more", value: 32 },
  { label: "Custom…", value: "custom" },
];
const CLOCK_OPTIONS = [
  { label: "No minimum", value: 0 },
  { label: "16 MHz or more", value: 16 },
  { label: "80 MHz or more", value: 80 },
  { label: "160 MHz or more", value: 160 },
  { label: "400 MHz or more", value: 400 },
  { label: "1000 MHz or more", value: 1000 },
  { label: "Custom…", value: "custom" },
];
const BUDGET_OPTIONS = [
  { label: "No limit", value: 0 },
  { label: "Under ₹500", value: 500 },
  { label: "Under ₹1,000", value: 1000 },
  { label: "Under ₹2,000", value: 2000 },
  { label: "Under ₹5,000", value: 5000 },
  { label: "Under ₹10,000", value: 10000 },
  { label: "Custom…", value: "custom" },
];
const RAM_OPTIONS = [
  { label: "No minimum", value: 0 },
  { label: "2 KB or more", value: 2 },
  { label: "32 KB or more", value: 32 },
  { label: "256 KB or more", value: 256 },
  { label: "1 MB or more (1,024 KB)", value: 1024 },
  { label: "512 MB or more", value: 524288 },
  { label: "Custom…", value: "custom" },
];
const RADIO_OPTIONS = [
  { label: "Wi-Fi", value: "wifi" },
  { label: "Bluetooth LE", value: "ble" },
  { label: "Thread", value: "thread" },
  { label: "Zigbee", value: "zigbee" },
  { label: "LoRa", value: "lora" },
];
const PRIORITY_OPTIONS = [
  { label: "Lowest estimated cost", value: "value" },
  { label: "Highest listed clock", value: "clock" },
  { label: "Most listed RAM", value: "ram" },
];

const STEPS = [
  { key: "domain", question: "What is your project domain?", options: DOMAIN_OPTIONS },
  {
    key: "gpio",
    question: "How much digital GPIO do you need?",
    hint: "PWM, analog-only, and relay I/O don't count as plain digital GPIO.",
    options: GPIO_OPTIONS,
    customUnit: "pins",
  },
  {
    key: "clock",
    question: "What's the minimum clock speed?",
    hint: "Clock speed isn't a fair comparison across different architectures.",
    options: CLOCK_OPTIONS,
    customUnit: "MHz",
  },
  {
    key: "budget",
    question: "What's your maximum board budget?",
    hint: "This checks against the upper end of each board's listed price range.",
    options: BUDGET_OPTIONS,
    customUnit: "₹",
  },
  {
    key: "ram",
    question: "How much RAM do you need, at minimum?",
    hint: "1 MB = 1,024 KB; 1 GB = 1,048,576 KB.",
    options: RAM_OPTIONS,
    customUnit: "KB",
  },
  {
    key: "radios",
    question: "Which wireless features do you need?",
    hint: "Pick as many as you need, or skip if none are required. Every one you pick must be listed.",
    options: RADIO_OPTIONS,
    multi: true,
  },
  { key: "priority", question: "How should we rank your matches?", options: PRIORITY_OPTIONS },
];

let req = {};
let stepIndex = 0;

function botMessage(html) {
  const el = document.createElement("div");
  el.className = "chat-msg chat-bot";
  el.innerHTML = html;
  chat.appendChild(el);
  el.scrollIntoView({ behavior: "smooth", block: "end" });
  return el;
}
function userMessage(text) {
  const el = document.createElement("div");
  el.className = "chat-msg chat-user";
  el.innerHTML = `<p>${esc(text)}</p>`;
  chat.appendChild(el);
  el.scrollIntoView({ behavior: "smooth", block: "end" });
}
function lockStep(msgEl) {
  msgEl.querySelectorAll("button, input").forEach((n) => (n.disabled = true));
  msgEl.classList.add("chat-answered");
}

function askStep(i) {
  const step = STEPS[i];
  if (!step) return showResults();
  const msg = botMessage(
    `<p>${esc(step.question)}</p>${step.hint ? `<small>${esc(step.hint)}</small>` : ""}<div class="chat-options" role="group"></div>`,
  );
  const group = msg.querySelector(".chat-options");
  if (step.multi) {
    const picked = new Set();
    step.options.forEach((opt) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "chat-chip";
      chip.textContent = opt.label;
      chip.addEventListener("click", () => {
        picked.has(opt.value) ? picked.delete(opt.value) : picked.add(opt.value);
        chip.classList.toggle("selected");
      });
      group.appendChild(chip);
    });
    const go = document.createElement("button");
    go.type = "button";
    go.className = "chat-chip chat-continue";
    go.textContent = "Continue";
    go.addEventListener("click", () => {
      req[step.key] = [...picked];
      lockStep(msg);
      userMessage(
        picked.size
          ? [...picked].map((v) => RADIO_OPTIONS.find((o) => o.value === v).label).join(", ")
          : "No wireless requirement",
      );
      stepIndex++;
      askStep(stepIndex);
    });
    group.appendChild(go);
    return;
  }
  step.options.forEach((opt) => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "chat-chip";
    chip.textContent = opt.label;
    chip.addEventListener("click", () => {
      if (opt.value === "custom") {
        group.innerHTML = `<input type="number" min="0" step="any" inputmode="decimal" placeholder="e.g. 250" /><button type="button" class="chat-chip chat-continue">Use this</button>`;
        const input = group.querySelector("input");
        const go = group.querySelector("button");
        input.focus();
        const submit = () => {
          const n = Number(input.value);
          if (!(n >= 0)) return input.focus();
          req[step.key] = n;
          lockStep(msg);
          userMessage(
            `${step.customUnit === "₹" ? "₹" : ""}${n.toLocaleString("en-IN")}${step.customUnit && step.customUnit !== "₹" ? " " + step.customUnit : ""}`,
          );
          stepIndex++;
          askStep(stepIndex);
        };
        go.addEventListener("click", submit);
        input.addEventListener("keydown", (e) => e.key === "Enter" && submit());
        return;
      }
      req[step.key] = opt.value;
      lockStep(msg);
      userMessage(opt.label);
      stepIndex++;
      askStep(stepIndex);
    });
    group.appendChild(chip);
  });
}

function recommendationCard(item, index, conditional) {
  const b = item.b;
  return `<article class="recommendation ${index === 0 && !conditional ? "best-match" : ""}"><div class="recommendation-top"><span>${conditional ? "VERIFY REQUIREMENTS" : index === 0 ? "TOP CATALOG MATCH" : "ALTERNATIVE"}</span><span>${esc(b.f)}</span></div><h3>${esc(b.n)}</h3><p class="advisor-processor">${esc(b.chip)}</p><p class="advisor-price">${priceLabel(b)} <small>estimated</small></p><p class="advisor-spec">${b.mhz.toLocaleString("en-IN")} MHz · ${esc(b.ram)} RAM · ${esc(b.g || "Unlisted")} I/O</p><ul>${item.reasons.map((r) => `<li>${esc(r)}</li>`).join("")}</ul>${item.checks.length ? `<div class="advisor-checks"><strong>Before choosing this board</strong><ul>${item.checks.map((r) => `<li>${esc(r)}</li>`).join("")}</ul></div>` : ""}<p class="advisor-note">${esc(b.note)}</p><button type="button" data-advisor-compare="${item.id}">${selected.has(item.id) ? "Added to comparison" : "Add to comparison"}</button></article>`;
}

function showResults() {
  const full = {
    domain: req.domain || "",
    gpio: Number(req.gpio) || 0,
    clock: Number(req.clock) || 0,
    budget: Number(req.budget) || 0,
    ram: Number(req.ram) || 0,
    priority: req.priority || "value",
    radios: req.radios || [],
  };
  const result = matchBoards(boards, full);
  const chosen = result.matches.slice(0, 3);
  const conditional = result.conditional.slice(0, 3);
  const rankedBy =
    full.priority === "clock"
      ? "listed clock speed"
      : full.priority === "ram"
        ? "listed RAM"
        : "upper price estimate";
  botMessage(
    `<div class="advisor-summary"><h3>${chosen.length ? "Your shortlist is ready." : conditional.length ? "A few candidates need a closer look." : "No catalog match for these requirements."}</h3><p>${result.matches.length} listed-spec matches · ${result.conditional.length} require verification · ${result.excluded} excluded. Ranked by ${rankedBy}.</p></div>${
      chosen.length
        ? `<div class="recommendation-grid">${chosen.map((r, i) => recommendationCard(r, i, false)).join("")}</div><p class="advisor-footnote">“Top” means highest ranked among listed-spec matches under your chosen priority. It is not a workload benchmark or a guarantee of compatibility.</p>`
        : ""
    }${
      !chosen.length && conditional.length
        ? `<p>These are not confirmed matches. The catalog leaves one or more of your requirements uncertain.</p><div class="recommendation-grid">${conditional.map((r, i) => recommendationCard(r, i, true)).join("")}</div>`
        : ""
    }${
      !chosen.length && !conditional.length
        ? "<p>Try a higher budget, fewer required pins, or fewer wireless requirements. We have not silently relaxed any of your inputs.</p>"
        : ""
    }<button type="button" class="chat-chip chat-restart">Start over</button>`,
  );
}

function startChat() {
  chat.innerHTML = "";
  req = {};
  stepIndex = 0;
  botMessage("<p>Tell me what you're building, one question at a time, and I'll suggest a board.</p>");
  askStep(0);
}
chat.addEventListener("click", (e) => {
  if (e.target.closest(".chat-restart")) startChat();
  const button = e.target.closest("[data-advisor-compare]");
  if (!button) return;
  selected.add(Number(button.dataset.advisorCompare));
  update();
  render();
});
startChat();

/* ---- Floating widget: open/close the chat panel. ---- */
const advisorFab = document.getElementById("advisorFab");
const advisorPanel = document.getElementById("advisorPanel");
const advisorOverlay = document.getElementById("advisorOverlay");
const advisorClose = document.getElementById("advisorClose");
let lastFocused = null;
function openAdvisor() {
  lastFocused = document.activeElement;
  advisorPanel.hidden = false;
  advisorOverlay.hidden = false;
  advisorFab.setAttribute("aria-expanded", "true");
  advisorFab.classList.add("is-open");
  document.body.classList.add("advisor-open");
  advisorClose.focus();
}
function closeAdvisor() {
  advisorPanel.hidden = true;
  advisorOverlay.hidden = true;
  advisorFab.setAttribute("aria-expanded", "false");
  advisorFab.classList.remove("is-open");
  document.body.classList.remove("advisor-open");
  (lastFocused || advisorFab).focus();
}
advisorFab.addEventListener("click", () => (advisorPanel.hidden ? openAdvisor() : closeAdvisor()));
advisorClose.addEventListener("click", closeAdvisor);
advisorOverlay.addEventListener("click", closeAdvisor);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !advisorPanel.hidden) closeAdvisor();
});
document.getElementById("navAdvisor").addEventListener("click", openAdvisor);
document.getElementById("heroAdvisor").addEventListener("click", openAdvisor);
