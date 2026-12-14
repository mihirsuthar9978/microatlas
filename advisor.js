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

const panel = $("#advisorPanel");
const chat = $("#advisor-chat");
const input = $("#message");
const form = $("#composer");
const fab = $("#advisorFab");
let requirements = { radios: [] };
let lastResults = [];

function bubble(html, outgoing = false) {
  const message = document.createElement("div");
  message.className = outgoing ? "chat-msg chat-user" : "chat-msg";
  const now = new Date();
  const stamp = document.createElement("time");
  stamp.dateTime = now.toISOString();
  stamp.textContent = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  message.innerHTML = html;
  message.append(stamp);
  chat.append(message);
  chat.scrollTop = Math.min(chat.scrollHeight - chat.clientHeight, message.offsetTop - chat.offsetTop - 10);
}

function resizeComposer() {
  form.querySelector("button").disabled = !input.value.trim();
  input.style.height = "auto";
  input.style.height = input.scrollHeight + "px";
}

function startChat() {
  requirements = { radios: [] };
  lastResults = [];
  chat.replaceChildren();
  input.value = "";
  resizeComposer();
  bubble("Hi, I’m Indus. What are you building? I can find boards and parts, explain protocols, or suggest design tools.<br>" +
    ["Wi-Fi board under ₹1,000", "Temperature sensors", "What is I2C?", "PCB design software"]
      .map((text) => '<button type="button" data-prompt>' + text + '</button>').join(""));
  input.focus();
}

function showItems(items, intro) {
  lastResults = items.slice(0, 3);
  const cards = lastResults.map(({ b, id, checks = [] }) => {
    const details = b.mhz != null
      ? [priceLabel(b), b.chip, b.mhz + " MHz", b.ram + " RAM", b.g && b.g + " I/O", b.radio]
      : [b.role, b.port, b.layer, b.link, b.task, b.target];
    const button = selected.has(id) ? "Added to comparison" : "Add to comparison";
    return '<div class="chat-result"><strong>' + boardTitle(catalog[id]) + '</strong><br>' + esc(b.note) +
      '<small>' + esc(details.filter(Boolean).join(" · ")) + '</small>' +
      (checks.length ? '<small>Check: ' + esc(checks.join(". ")) + '</small>' : "") +
      '<button type="button" data-advisor-compare="' + id + '">' + button + '</button></div>';
  });
  bubble(esc(intro) + cards.join(""));
}

const radioWords = {
  wifi: /\bwi[ -]?fi\b/, ble: /\b(ble|bluetooth|bt)\b/, lora: /\blora\b/,
  thread: /\bthread\b/, zigbee: /\bzigbee\b/,
};
const domains = { R: /robot|rover/, L: /\blinux\b/, A: /\bai\b|vision/, I: /\biot\b|smart home/, E: /embedded|beginner|learning/ };
function boardRequest(q) {
  const changes = {};
  const budget = q.match(/(?:₹|rs\.?|inr|under|below|budget(?: of| is)?|up to|within|max(?:imum)?)\s*(?:₹|rs\.?|inr)?\s*(\d+(?:\.\d+)?)\s*(k\b)?(?![\d.]|\s*(?:[kmgt]?(?:hz|b)|gpio|pins))/)
    || q.match(/(\d+(?:\.\d+)?)\s*(k)?\s*(?:rupees|rs\b|inr\b)/);
  const gpio = q.match(/(\d+)\s*\+?\s*(?:gpio|pins?\b)/) || q.match(/gpio\s*[:=]?\s*(\d+)/);
  const clock = q.match(/(\d+(?:\.\d+)?)\s*([mg])hz\b/);
  const ram = q.match(/(\d+(?:\.\d+)?)\s*([kmg])i?b\b/);
  if (budget) changes.budget = Number(budget[1]) * (budget[2] ? 1000 : 1);
  if (gpio) changes.gpio = Number(gpio[1]);
  if (clock) changes.clock = Number(clock[1]) * (clock[2] === "g" ? 1000 : 1);
  if (ram) changes.ram = Number(ram[1]) * { k: 1, m: 1024, g: 1048576 }[ram[2]];
  if (/no budget limit|any budget|unlimited budget/.test(q)) changes.budget = 0;
  const domain = Object.keys(domains).find((key) => domains[key].test(q));
  if (domain) changes.domain = domain;
  if (/fastest|highest clock/.test(q)) changes.priority = "clock";
  if (/most ram|highest ram/.test(q)) changes.priority = "ram";
  if (/cheap|lowest price/.test(q)) changes.priority = "value";
  const radios = Object.keys(radioWords).filter((key) => radioWords[key].test(q));
  if (radios.length) changes.radios = [...new Set([...requirements.radios, ...radios])];
  const model = q.match(/\b(?:esp(?:32|8266|12|01)(?:-?[sch]\d+)?|arduino(?: (?:uno|nano|mega))?|stm32\w*|raspberry pi(?: (?:pico|[345]))?|pico|teensy|nucleo|nodemcu)\b/);
  if (model) changes.model = model[0];
  return changes;
}

function suggestBoards(changes) {
  Object.assign(requirements, changes);
  const r = requirements;
  const result = matchBoards(boards, r);
  const wanted = ({ b }) => !r.model || normalize(b.n + "|" + b.chip).includes(normalize(r.model));
  const matches = result.matches.filter(wanted);
  const options = matches.length ? matches : result.conditional.filter(wanted);
  const filters = [r.model, labels[r.domain], ...r.radios.map((s) => s.toUpperCase()),
    r.budget && "up to " + inr(r.budget), r.gpio && r.gpio + "+ GPIO",
    r.clock && r.clock + "+ MHz", r.ram && r.ram + "+ KB RAM"].filter(Boolean).join(", ");
  const subject = filters ? " for " + filters : "";
  if (!options.length) {
    lastResults = [];
    return bubble(esc("I couldn’t find a board" + subject + ". Try a different budget or start a new chat to clear the requirements."));
  }
  const order = { ram: "most RAM", clock: "highest clock speed" }[r.priority] || "lowest upper price estimate";
  showItems(options, (matches.length ? "My picks" : "Possible matches that need checking") + subject + ", ordered by " + order + ".");
}

function reply(text) {
  const q = text.toLowerCase().replace(/(\d),(?=\d)/g, "$1").trim();
  if (/^(hi|hello|hey|help|namaste)[!.? ]*$/.test(q))
    return bubble("Tell me a model name, a project or a budget. Try “ESP32 under ₹800”, then “add Bluetooth” or “20 GPIO”.");
  if (/^(thanks|thank you)[!. ]*$/.test(q)) return bubble("You’re welcome! What else do you need for your build?");
  if (/^(reset|start over|new chat)$/.test(q)) return startChat();
  if (/^(compare|compare them|compare all|compare these)[.!?]*$/.test(q) && lastResults.length) {
    lastResults.forEach(({ id }) => selected.add(id));
    update();
    render();
    if (panel.open) return compare();
    return bubble("I added those items to your comparison.");
  }
  const board = /\b(?:boards?|mcus?|microcontrollers?)\b/.test(q);
  const type = board ? "Board" : /\b(?:software|tools?|ides?|simulators?|sdks?)\b/.test(q) ? "Software"
    : /\bprotocols?\b/.test(q) ? "Protocol"
    : /\b(?:actuators?|motors?|servos?|pumps?|valves?|relays?)\b/.test(q) ? "Actuator"
    : /\bsensors?\b/.test(q) ? "Sensor" : "";
  const changes = boardRequest(q);
  const explain = /^(what (is|are)|explain|tell me about)\b/.test(q);
  const words = q.replace(/[?!,:/]/g, " ").split(/\s+/)
    .filter((w) => !/^(a|an|the|i|my|me|to|of|is|are|what|about|tell|explain|suggest|recommend|show|find|need|want|please|best|for|with|and|or|vs|compare|which|some|do|you|can|use|using|sensors?|actuators?|software|tools?|protocols?|boards?)$/.test(w))
    .map((w) => normalize(w.replace(/^(motor|servo|pump|valve|relay|simulator|ide|sdk)s$/, "$1")));
  const query = words.join("");
  const direct = query && catalog.find((b) => normalize(b.n) === query && (!type || type === b.kind));
  const refining = !explain && changes.radios && Object.keys(requirements).length > 1;
  if (direct && !refining) return showItems([{ b: direct, id: direct.id }], "Here’s what the catalog lists.");
  if (!explain && (board || (!type && Object.keys(changes).length))) {
    if (/\b(without|no|exclude)\s+(wi[ -]?fi|ble|bluetooth|zigbee|thread|lora)/.test(q))
      return bubble("I can check required radios, but I can’t confirm a radio is absent. Which features do you need?");
    return suggestBoards(changes);
  }
  const hits = [];
  for (const b of catalog) {
    if (type && b.kind !== type) continue;
    const name = normalize(b.n);
    const info = normalize([b.f, b.role, b.port, b.layer, b.link, b.task, b.target, b.chip, b.note].join("|"));
    const score = words.reduce((sum, w) => sum + (name.includes(w) ? 3 : info.includes(w) ? 2 : 0), 0);
    if (score || (!words.length && type)) hits.push({ b, id: b.id, score: score + (query && name.startsWith(query) ? 10 : 0) });
  }
  hits.sort((a, b) => b.score - a.score);
  if (hits.length) return showItems(hits.filter((item) => item.score === hits[0].score), "Here’s what I found in the catalog.");
  lastResults = [];
  bubble("I couldn’t match that to the catalog. Try a part number like DHT11, a protocol like SPI, or a board request with a budget.");
}

function send(text) {
  if (!text) return;
  input.value = "";
  resizeComposer();
  input.focus();
  bubble(esc(text), true);
  const typing = document.createElement("div");
  typing.className = "chat-msg chat-typing";
  typing.setAttribute("role", "status");
  typing.setAttribute("aria-label", "Indus is typing");
  typing.innerHTML = "<span></span><span></span><span></span>";
  chat.append(typing);
  chat.scrollTop = chat.scrollHeight;
  setTimeout(() => {
    if (!typing.isConnected) return;
    typing.remove();
    reply(text);
  }, 1000);
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  send(input.value.trim());
});
input.addEventListener("input", resizeComposer);
input.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
    event.preventDefault();
    form.requestSubmit();
  }
});
chat.addEventListener("click", (event) => {
  const prompt = event.target.closest("[data-prompt]");
  if (prompt) return send(prompt.textContent);
  const button = event.target.closest("[data-advisor-compare]");
  if (!button) return;
  selected.add(Number(button.dataset.advisorCompare));
  update();
  render();
  compare();
});
function openAdvisor() {
  panel.showModal();
  fab.setAttribute("aria-expanded", "true");
  if (!chat.childElementCount) startChat();
  else resizeComposer();
  input.focus();
}
for (const button of [fab, $("#navAdvisor"), $("#heroAdvisor")]) {
  button.addEventListener("click", openAdvisor);
}
$("#newChat").addEventListener("click", startChat);
$("#advisorClose").addEventListener("click", () => panel.close());
panel.addEventListener("close", () => fab.setAttribute("aria-expanded", "false"));
panel.addEventListener("click", (event) => {
  if (event.target !== panel) return;
  const rect = panel.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom) panel.close();
});
