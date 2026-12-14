const $ = (s) => document.querySelector(s);
const esc = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );
const themeButtons = document.querySelectorAll(".theme-toggle");
function reflectTheme() {
  const dark = root.dataset.theme === "dark";
  for (const button of themeButtons) {
    button.textContent = dark ? "☀" : "☾";
    button.title = dark ? "Switch to light mode" : "Switch to dark mode";
    button.setAttribute("aria-pressed", dark);
  }
}
reflectTheme();
for (const button of themeButtons) {
  button.onclick = () => {
    root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
    reflectTheme();
    try {
      localStorage.setItem("microatlas.theme", root.dataset.theme);
    } catch { /* Keep the selection for this page when storage is blocked. */ }
  };
}

const inr = (n) => (n == null ? "Not specified" : "₹" + n.toLocaleString("en-IN"));
const priceLabel = (b) => (b.p == null ? "Not specified" : `${inr(b.p)}–${inr(b.p2)}`);
const labels = { E: "Embedded", I: "IoT", R: "Robotics", A: "AI / vision", L: "Linux" };
const colors = {
  "Raspberry Pi": "#e9efdc",
  Arduino: "#dcefee",
  ESP: "#e7e2ef",
  STM32: "#dfe8f0",
  "Linux SBC": "#e7e9df",
  "Other MCU": "#eee6dc",
  "Robot controller": "#e9dfdf",
};
const selected = new Set();
let filter = "All";
const catalog = [...boards.map((b) => ({ ...b, kind: "Board" })), ...components, ...protocols, ...software]
  .map((b, id) => ({ ...b, id }));
let kind = "";
let collection = catalog;
const names = { Board: "boards", Sensor: "sensors", Actuator: "actuators", Protocol: "protocols & interfaces", Software: "software tools" };
const washes = { Sensor: "#dcefee", Actuator: "#f4e6d5", Protocol: "#dfe8f0", Software: "#e7e2ef" };
const fields = {
  Sensor: [["Measures", "role"], ["Interface", "port"]],
  Actuator: [["Output", "role"], ["Control", "port"]],
  Protocol: [["Layer / role", "layer"], ["Runs over", "link"]],
  Software: [["Main task", "task"], ["Target", "target"], ["Price", "cost"]],
};
$(".hero-note").textContent = Object.entries(names)
  .map(([type, name]) => catalog.filter((b) => b.kind === type).length + " " + name)
  .join(" · ");
const hardwareNote = $(".source-note").textContent;

function setKind(button) {
  kind = button.dataset.kind;
  collection = kind ? catalog.filter((b) => b.kind === kind) : catalog;
  document.querySelectorAll("#kinds button").forEach((btn) => btn.setAttribute("aria-pressed", btn === button));
  $("#maker").innerHTML = '<option value="">All families</option>' + [...new Set(collection.map((b) => b.f))]
    .map((f) => `<option>${esc(f)}</option>`).join("");
  $(".source-note").textContent = {
    Protocol: "Communication protocols, buses and radio technologies. Compare the role of each standard and the link it uses.",
    Software: "Embedded design software for circuit design, firmware, simulation and testing. Check the tool’s website for supported devices and licensing.",
  }[kind] || hardwareNote;
  const sort = $("#sort");
  sort.querySelector('[value="clock"]').disabled = kind !== "Board";
  sort.querySelector('[value="price"]').disabled = !collection.some((b) => b.p != null);
  if (sort.selectedOptions[0].disabled) sort.value = "default";
  render();
}
$("#kinds").addEventListener("click", (event) => {
  const button = event.target.closest("[data-kind]");
  if (button) setKind(button);
});

const normalize = (value) => value.toLowerCase().replaceAll("²", "2").replace(/[- ]/g, "");
function partArt(b) {
  const original = photos[b.n];
  const image = media[b.n];
  if (!original && !image) return illustration(b);
  const [src, url, source, label] = image || [original.src, "", original.author + " · " + original.lic];
  const credit = url
    ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(source)} ↗</a>`
    : esc(source);
  return `<img class="board-photo" src="${esc(src)}" data-art="${b.id}" alt="${esc(label || b.n)}" loading="lazy" decoding="async" referrerpolicy="no-referrer">
    <span class="art-credit">${label ? esc(label) + " · " : ""}${credit}</span>`;
}

document.addEventListener("error", (event) => {
  const img = event.target;
  if (!img.matches?.("img[data-art]")) return;
  img.nextElementSibling.remove();
  img.outerHTML = illustration(catalog[img.dataset.art]);
}, true);

function illustration(b) {
  if (b.kind === "Protocol") {
    return `<div class="link-diagram" aria-hidden="true"><strong>${esc(b.n)}</strong><span>${esc(b.link)}</span></div>`;
  }
  if (b.kind === "Software") {
    return `<div class="tool-window" aria-hidden="true"><span>● ● ●</span><strong>${esc(b.n)}</strong></div>`;
  }
  if (b.kind === "Board") return `<div class="board-illustration" aria-hidden="true"><div class="mini-chip">${esc(b.f)}</div></div><span class="illustration-label">Illustration</span>`;
  const symbol = {
    Sensor: '<circle cx="50" cy="50" r="6" fill="currentColor"/><path d="M37 37a18 18 0 0 0 0 26M63 37a18 18 0 0 1 0 26M28 28a31 31 0 0 0 0 44M72 28a31 31 0 0 1 0 44"/>',
    Actuator: '<circle cx="50" cy="50" r="16"/><path d="M19 50a31 31 0 0 1 55-20l-1-13m1 13-13-1M81 50a31 31 0 0 1-55 20l1 13m-1-13 13 1"/>',
  }[b.kind];
  return `<svg width="112" height="112" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${symbol}</svg>`;
}

const boardSpecs = [
  ["Chip / core", "chip"],
  ["Clock (MHz)", "mhz"],
  ["RAM", "ram"],
  ["Storage", "fl"],
  ["GPIO / I/O", "g"],
  ["Wireless", "radio"],
];
const tags = (b) => [...b.use].map((t) => `<span class="tag">${labels[t] || esc(t)}</span>`).join("");
function boardTitle(b) {
  return `<button type="button" class="board-title" data-open-board="${b.id}" aria-haspopup="dialog">${esc(b.n)}</button>`;
}
const product = $("#product");
$("#productBack").onclick = () => product.close();
product.addEventListener("close", () => {
  if ($("#dialog").open) renderComparison();
});
document.addEventListener("click", (event) => {
  const title = event.target.closest("[data-open-board]");
  if (!title) return;
  const b = catalog[title.dataset.openBoard];
  $("#productContent").innerHTML = `
    <div class="card-art" style="--wash:${colors[b.f]}">${partArt(b)}</div>
    <section class="product-info">
      <p class="eyebrow">${esc(b.f)} · ${b.kind === "Board" ? "Development board" : esc(b.kind)}</p>
      <h2 id="productName">${esc(b.n)}</h2>
      <p>${esc(b.note)}</p>
      <div class="tags">${tags(b)}</div>
      <div class="product-price">${b.cost || (b.p == null ? "Price unavailable" : priceLabel(b) + "<small>Estimated price in India</small>")}</div>
      <div class="product-actions">
        <button class="primary" id="productSelect"></button>
        <button id="productCompare">Compare selection</button>
      </div>
      <h3>Technical specifications</h3>
      <dl>${(b.kind === "Board" ? boardSpecs : fields[b.kind] || []).map(([label, key]) => `<div><dt>${label}</dt><dd>${esc(b[key] || "Not listed")}</dd></div>`).join("")}</dl>
    </section>`;
  const select = $("#productSelect");
  const view = $("#productCompare");
  function syncSelection() {
    select.textContent = selected.has(b.id) ? "Remove from comparison" : "Add to comparison";
    view.hidden = !selected.has(b.id) || selected.size < 2 || $("#dialog").open;
    view.textContent = "Compare (" + selected.size + ")";
  }
  select.onclick = () => {
    const checkbox = document.querySelector(`[data-board="${b.id}"]`);
    setSelected(b.id, !selected.has(b.id));
    if (checkbox) checkbox.checked = selected.has(b.id);
    syncSelection();
  };
  view.onclick = compare;
  syncSelection();
  product.showModal();
  product.scrollTop = 0;
});

function render() {
  const q = normalize($("#search").value.trim());
  const list = collection
    .filter(
      (b) =>
        (!$("#maker").value || b.f === $("#maker").value) &&
        (filter === "All" || b.use.includes(filter)) &&
        normalize([b.n, b.kind, b.f, b.role, b.port, b.layer, b.link, b.task, b.target, b.chip, b.radio, b.note, b.ram, b.fl, b.g].join("|")).includes(q),
    );
  const sort = $("#sort").value;
  if (sort === "name") list.sort((a, b) => a.n.localeCompare(b.n));
  if (sort === "price") list.sort((a, b) => (a.p == null) - (b.p == null) || (a.p ?? 0) - (b.p ?? 0));
  if (sort === "clock") list.sort((a, b) => b.mhz - a.mhz);
  $("#results").textContent = `${list.length} of ${collection.length} ${names[kind] || "entries"}`;
  $("#empty").hidden = !!list.length;
  $("#grid").innerHTML = list
    .map((b) => {
      const specs = b.kind === "Board"
        ? `<dl class="specs"><div><dt>Clock</dt><dd>${b.mhz.toLocaleString("en-IN")} MHz</dd></div><div><dt>RAM</dt><dd>${esc(b.ram)}</dd></div><div><dt>Storage</dt><dd>${esc(b.fl)}</dd></div><div><dt>GPIO / I/O</dt><dd>${esc(b.g || "Not listed")}</dd></div></dl><p class="radio">${esc(b.radio)}</p>`
        : `<dl class="specs">${fields[b.kind].map(([label, key]) =>
            `<div><dt>${label}</dt><dd>${esc(b[key])}</dd></div>`).join("")}</dl>`;
      const detail = b.site
        ? `<a href="https://${esc(b.site)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(b.n)} website">Visit website ↗</a>`
        : b.kind === "Protocol" ? "" : `<div class="price">${b.cost || (b.p == null ? "Price unavailable" : priceLabel(b) + "<small>Catalog estimate</small>")}</div>`;
      return `<article class="card">
        <div class="card-art" style="--wash:${colors[b.f] || washes[b.kind]}">
          <span class="category">${esc(b.f)}</span>${partArt(b)}
        </div>
        <div class="body"><span class="manufacturer">${esc(b.kind)}</span><h3>${boardTitle(b)}</h3>
        ${b.chip ? `<p class="core-label">${esc(b.chip)}</p>` : ""}
        <p class="description">${esc(b.note)}</p>${specs}
        <div class="tags">${tags(b)}</div><div class="card-bottom">${detail}<label><input type="checkbox" data-board="${b.id}" ${selected.has(b.id) ? "checked" : ""} aria-label="Compare ${esc(b.n)}">Compare</label></div></div></article>`;
    })
    .join("");
}
$("#search").addEventListener("input", render);
$("#maker").addEventListener("change", render);
$("#sort").addEventListener("change", render);
$("#filters").addEventListener("click", (e) => {
  const b = e.target.closest("[data-filter]");
  if (!b) return;
  filter = b.dataset.filter;
  document.querySelectorAll("#filters button").forEach((x) => {
    x.classList.toggle("active", x === b);
    x.setAttribute("aria-pressed", x === b);
  });
  render();
});
function update() {
  // Keep advisor recommendation buttons in step with the compare selection.
  document.querySelectorAll("[data-advisor-compare]").forEach((btn) => {
    btn.textContent = selected.has(Number(btn.dataset.advisorCompare))
      ? "Added to comparison"
      : "Add to comparison";
  });
  $("#count").textContent = selected.size;
  $("#tray").hidden = !selected.size;
  $("#trayText").textContent = `${selected.size} item${selected.size === 1 ? "" : "s"} selected`;
}
$("#grid").addEventListener("change", (e) => {
  if (!e.target.matches("[data-board]")) return;
  setSelected(Number(e.target.dataset.board), e.target.checked);
});
function setSelected(id, checked) {
  checked ? selected.add(id) : selected.delete(id);
  update();
}
$("#clear").onclick = () => {
  selected.clear();
  update();
  render();
};
$("#reset").onclick = () => {
  $("#search").value = "";
  $("#maker").value = "";
  $("#sort").value = "default";
  $("#filters button").click();
};
let wiringOnly = false;
function renderComparison() {
  const list = [...selected].map((id) => catalog[id]);
  $("#dialogTitle").textContent = wiringOnly ? "Wiring." : "Side by side.";
  if (wiringOnly) {
    $("#comparison").innerHTML =
      buildCheck(list) + wiringDiagram(list) ||
      "<p>Select one board and at least one sensor or actuator to draw the wiring.</p>";
    return;
  }
  $("#comparison").innerHTML = list.length
    ? buildCheck(list) + wiringDiagram(list) + `<table><thead><tr><th>Item</th>${list.map((b) => `<th>${product.open ? esc(b.n) : boardTitle(b)}</th>`).join("")}</tr></thead><tbody>${[
        ["Type", "kind"],
        ["Family", "f"],
        ["Function", "role"],
        ["Interface / control", "port"],
        ...fields.Protocol,
        ...fields.Software,
        ...boardSpecs,
        ["Notes", "note"],
        ["Estimated INR price", "p"],
      ]
        .filter(([, key]) => list.some((b) => b[key] != null))
        .map(
          ([label, key]) =>
            `<tr><th>${label}</th>${list.map((b) => `<td>${key === "p" && b.p != null ? priceLabel(b) : esc(b[key] ?? "—")}</td>`).join("")}</tr>`,
        )
        .join(
          "",
        )}</tbody></table>`
    : "<p>Select Compare on catalog cards to build your side-by-side view.</p>";
}
function compare() {
  wiringOnly = false;
  renderComparison();
  $("#dialog").showModal();
}
$("#compare").onclick = compare;
$("#compareTop").onclick = compare;
$("#wire").onclick = () => {
  wiringOnly = true;
  renderComparison();
  $("#dialog").showModal();
};
$("#close").onclick = () => $("#dialog").close();
$("#dialog").addEventListener("click", (e) => {
  if (e.target === $("#dialog")) {
    const r = e.target.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      e.target.close();
  }
});
setKind($("#kinds button"));
