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
const advisorForm = document.getElementById("advisor-form");
const advisorResults = document.getElementById("advisor-results");
function recommendationCard(item, index, conditional) {
  const b = item.b;
  return `<article class="recommendation ${index === 0 && !conditional ? "best-match" : ""}"><div class="recommendation-top"><span>${conditional ? "VERIFY REQUIREMENTS" : index === 0 ? "TOP CATALOG MATCH" : "ALTERNATIVE"}</span><span>${esc(b.f)}</span></div><h3>${esc(b.n)}</h3><p class="advisor-processor">${esc(b.chip)}</p><p class="advisor-price">${priceLabel(b)} <small>estimated</small></p><p class="advisor-spec">${b.mhz.toLocaleString("en-IN")} MHz · ${esc(b.ram)} RAM · ${esc(b.g || "Unlisted")} I/O</p><ul>${item.reasons.map((r) => `<li>${esc(r)}</li>`).join("")}</ul>${item.checks.length ? `<div class="advisor-checks"><strong>Before choosing this board</strong><ul>${item.checks.map((r) => `<li>${esc(r)}</li>`).join("")}</ul></div>` : ""}<p class="advisor-note">${esc(b.note)}</p><button type="button" data-advisor-compare="${item.id}">${selected.has(item.id) ? "Added to comparison" : "Add to comparison"}</button></article>`;
}
advisorForm.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!advisorForm.reportValidity()) return;
  const f = new FormData(advisorForm);
  const req = {
    domain: f.get("domain"),
    gpio: Number(f.get("gpio")) || 0,
    clock: Number(f.get("clock")) || 0,
    budget: Number(f.get("budget")) || 0,
    ram: Number(f.get("ram")) || 0,
    priority: f.get("priority"),
    radios: f.getAll("radio"),
  };
  const result = matchBoards(boards, req);
  const chosen = result.matches.slice(0, 3);
  const conditional = result.conditional.slice(0, 3);
  advisorResults.innerHTML = `<div class="advisor-summary"><h3>${chosen.length ? "Your shortlist is ready." : conditional.length ? "A few candidates need a closer look." : "No catalog match for these requirements."}</h3><p>${result.matches.length} listed-spec matches · ${result.conditional.length} require verification · ${result.excluded} excluded. Ranked by ${req.priority === "clock" ? "listed clock speed" : req.priority === "ram" ? "listed RAM" : "upper price estimate"}.</p></div>${chosen.length ? `<div class="recommendation-grid">${chosen.map((r, i) => recommendationCard(r, i, false)).join("")}</div><p class="advisor-footnote">“Top” means highest ranked among listed-spec matches under your chosen priority. It is not a workload benchmark or a guarantee of compatibility.</p>` : ""}${!chosen.length && conditional.length ? `<p>These are not confirmed matches. The catalog leaves one or more of your requirements uncertain.</p><div class="recommendation-grid">${conditional.map((r, i) => recommendationCard(r, i, true)).join("")}</div>` : ""}${!chosen.length && !conditional.length ? "<p>Try a higher budget, fewer required pins, or fewer wireless requirements. We have not silently relaxed any of your inputs.</p>" : ""}`;
});
advisorForm.addEventListener("reset", () => {
  advisorResults.innerHTML = "";
});
advisorResults.addEventListener("click", (e) => {
  const button = e.target.closest("[data-advisor-compare]");
  if (!button) return;
  selected.add(Number(button.dataset.advisorCompare));
  update();
  render();
});
