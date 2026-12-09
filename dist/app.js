const $ = (s) => document.querySelector(s);
const esc = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );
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
$("#maker").innerHTML += [...new Set(boards.map((b) => b.f))]
  .map((f) => `<option>${esc(f)}</option>`)
  .join("");
function render() {
  const q = $("#search").value.trim().toLowerCase();
  let list = boards
    .map((b, id) => ({ ...b, id }))
    .filter(
      (b) =>
        (!$("#maker").value || b.f === $("#maker").value) &&
        (filter === "All" || b.use.includes(filter)) &&
        [b.n, b.f, b.chip, b.radio, b.note, b.ram, b.fl, b.g].join(" ").toLowerCase().includes(q),
    );
  const sort = $("#sort").value;
  if (sort === "name") list.sort((a, b) => a.n.localeCompare(b.n));
  if (sort === "price") list.sort((a, b) => (a.p == null) - (b.p == null) || (a.p ?? 0) - (b.p ?? 0));
  if (sort === "clock") list.sort((a, b) => b.mhz - a.mhz);
  $("#results").textContent = `${list.length} of ${boards.length} boards`;
  $("#empty").hidden = !!list.length;
  $("#grid").innerHTML = list
    .map((b) => {
      const ph = photos[b.n];
      return `<article class="card"><div class="card-art" style="--wash:${colors[b.f]}"><span class="category">${esc(b.f)}</span>${ph ? `<img class="board-photo" src="${esc(ph.src)}" alt="${esc(b.n)}" loading="lazy">` : `<div class="board-illustration" aria-hidden="true"><div class="mini-chip">${esc(b.f)}</div></div><span class="illustration-label">Illustration</span>`}</div><div class="body"><span class="manufacturer">${esc(b.f)}</span><h3>${esc(b.n)}</h3><p class="core-label">${esc(b.chip)}</p><p class="description">${esc(b.note)}</p><dl class="specs"><div><dt>Clock</dt><dd>${b.mhz.toLocaleString("en-IN")} MHz</dd></div><div><dt>RAM</dt><dd>${esc(b.ram)}</dd></div><div><dt>Storage</dt><dd>${esc(b.fl)}</dd></div><div><dt>GPIO / I/O</dt><dd>${esc(b.g || "Not listed")}</dd></div></dl><p class="radio">${esc(b.radio)}</p><div class="tags">${[...b.use].map((t) => `<span class="tag">${labels[t] || esc(t)}</span>`).join("")}</div><div class="card-bottom"><div class="price">${priceLabel(b)}<small>Catalog estimate</small></div><label><input type="checkbox" data-board="${b.id}" ${selected.has(b.id) ? "checked" : ""} aria-label="Compare ${esc(b.n)}">Compare</label></div></div></article>`;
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
  $("#trayText").textContent = `${selected.size} board${selected.size === 1 ? "" : "s"} selected`;
}
$("#grid").addEventListener("change", (e) => {
  if (!e.target.matches("[data-board]")) return;
  const id = Number(e.target.dataset.board);
  e.target.checked ? selected.add(id) : selected.delete(id);
  update();
});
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
function compare() {
  const list = [...selected].map((id) => boards[id]);
  $("#comparison").innerHTML = list.length
    ? `<table><thead><tr><th>Development board</th>${list.map((b) => `<th>${esc(b.n)}</th>`).join("")}</tr></thead><tbody>${[
        ["Family", "f"],
        ["Chip / core", "chip"],
        ["Clock (MHz)", "mhz"],
        ["RAM", "ram"],
        ["Storage", "fl"],
        ["GPIO / I/O", "g"],
        ["Wireless", "radio"],
        ["Notes", "note"],
      ]
        .map(
          ([label, key]) =>
            `<tr><th>${label}</th>${list.map((b) => `<td>${esc(b[key] || "Not listed")}</td>`).join("")}</tr>`,
        )
        .join(
          "",
        )}<tr><th>Estimated INR price</th>${list.map((b) => `<td>${priceLabel(b)}</td>`).join("")}</tr></tbody></table>`
    : "<p>Select Compare on board cards to build your side-by-side view.</p>";
  $("#dialog").showModal();
}
$("#compare").onclick = compare;
$("#compareTop").onclick = compare;
$("#close").onclick = () => $("#dialog").close();
$("#dialog").addEventListener("click", (e) => {
  if (e.target === $("#dialog")) {
    const r = e.target.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      e.target.close();
  }
});
render();
