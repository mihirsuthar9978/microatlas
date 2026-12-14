// Wiring diagram: draws default-pin connections between one board and the selected parts as SVG.
// shortcut: pins are each board family's common Arduino/SDK defaults, not per-board pinouts; unmapped boards get generic labels.
const pinMaps = [
  { re: /Mega 2560/, i2c: ["20", "21"], spi: ["51", "50", "52", "53"], gpio: "D2 D3 D4 D5 D6 D7 D8 D9 D10 D11 D12 D13 D22 D23 D24 D25", adc: "A0 A1 A2 A3 A4 A5 A6 A7" },
  { re: /UNO R3|UNO R4|Nano \(clone\)|Nano Every|Nano R4|Pro Mini/, i2c: ["A4", "A5"], spi: ["D11", "D12", "D13", "D10"], gpio: "D2 D3 D4 D5 D6 D7 D8 D9", adc: "A0 A1 A2 A3" },
  { re: /ESP32 DevKit V1|ESP32-DevKitC \(WROVER\)/, i2c: ["GPIO21", "GPIO22"], spi: ["GPIO23", "GPIO19", "GPIO18", "GPIO5"], uart: ["GPIO17", "GPIO16"], gpio: "GPIO25 GPIO26 GPIO27 GPIO13 GPIO14 GPIO4 GPIO32 GPIO33", adc: "GPIO34 GPIO35 GPIO36 GPIO39 GPIO32 GPIO33" },
  { re: /ESP32-S3-DevKitC/, i2c: ["GPIO8", "GPIO9"], spi: ["GPIO11", "GPIO13", "GPIO12", "GPIO10"], uart: ["GPIO17", "GPIO18"], gpio: "GPIO14 GPIO15 GPIO16 GPIO21 GPIO38 GPIO39 GPIO40 GPIO41", adc: "GPIO1 GPIO2 GPIO3 GPIO4 GPIO5 GPIO6 GPIO7" },
  { re: /Pico/, i2c: ["GP4", "GP5"], spi: ["GP19", "GP16", "GP18", "GP17"], uart: ["GP0", "GP1"], gpio: "GP2 GP3 GP6 GP7 GP8 GP9 GP10 GP11 GP12 GP13 GP14 GP15", adc: "GP26 GP27 GP28" },
  { re: /^Raspberry Pi|Compute Module/, i2c: ["GPIO2", "GPIO3"], spi: ["GPIO10", "GPIO9", "GPIO11", "GPIO8"], uart: ["GPIO14", "GPIO15"], gpio: "GPIO17 GPIO27 GPIO22 GPIO23 GPIO24 GPIO25 GPIO5 GPIO6 GPIO12 GPIO13 GPIO16 GPIO26", adc: "" },
  { re: /Blue Pill|Black Pill/, i2c: ["PB7", "PB6"], spi: ["PA7", "PA6", "PA5", "PA4"], uart: ["PA9", "PA10"], gpio: "PB0 PB1 PB10 PA8 PA15 PB3 PB4 PB5 PB12 PB13 PB14 PB15", adc: "PA0 PA1 PA2 PA3" },
];
const generic = { i2c: ["SDA", "SCL"], spi: ["MOSI", "MISO", "SCK", "CS"], gpio: Array.from({ length: 16 }, (_, i) => "GPIO" + (i + 1)).join(" "), adc: "ADC0 ADC1 ADC2 ADC3 ADC4 ADC5" };

// Signal pins each part exposes, by interface; [part pin, pool, colour].
function partPins(port = "") {
  const p = port.toLowerCase(), k = pinsFor(port);
  if (k.i2c) return [["SDA", "sda"], ["SCL", "scl"]];
  if (k.spi) return [["MOSI", "mosi"], ["MISO", "miso"], ["SCK", "sck"], ["CS", "cs"]];
  if (k.uart) return [["RX", "tx"], ["TX", "rx"]];
  if (p.includes("xyz")) return [["X", "adc"], ["Y", "adc"], ["Z", "adc"]];
  if (p.includes("xy")) return [["VRx", "adc"], ["VRy", "adc"], ["SW", "gpio"]];
  if (k.adc) return [["OUT", "adc"]];
  if (p.includes("trigger")) return [["TRIG", "gpio"], ["ECHO", "gpio"]];
  if (p.includes("quadrature")) return [["A", "gpio"], ["B", "gpio"]];
  if (p.includes("clock / data")) return [["CLK", "gpio"], ["DT", "gpio"]];
  if (p.includes("i²s")) return [["BCLK", "gpio"], ["LRCLK", "gpio"], ["DIN", "gpio"]];
  if (p.includes("uln2003")) return [["IN1", "gpio"], ["IN2", "gpio"], ["IN3", "gpio"], ["IN4", "gpio"]];
  if (k.pins === 3) return [["IN1", "gpio"], ["IN2", "gpio"], ["EN/PWM", "gpio"]];
  return [["SIG", "gpio"]];
}
const wireColor = { pwr: "#d1495b", gnd: "#333", sda: "#2b6cb0", scl: "#2b6cb0", mosi: "#7b4fbf", miso: "#7b4fbf", sck: "#7b4fbf", cs: "#7b4fbf", tx: "#dd8a1f", rx: "#dd8a1f", adc: "#2a9d6a", gpio: "#178a8f" };

function wiringDiagram(list) {
  const boards = list.filter((b) => b.kind === "Board");
  const parts = list.filter((b) => (b.kind === "Sensor" || b.kind === "Actuator") && !/mipi|parallel/i.test(b.port));
  if (boards.length !== 1 || !parts.length) return "";
  const b = boards[0];
  const map = pinMaps.find((m) => m.re.test(b.n)) || generic;
  const gpio = map.gpio.split(" "), adc = map.adc ? map.adc.split(" ") : [];
  const volt = typeof fiveVolt !== "undefined" && fiveVolt.test(b.n) ? "5V" : "3V3";
  const fixed = { pwr: volt, gnd: "GND", sda: map.i2c[0], scl: map.i2c[1], mosi: map.spi[0], miso: map.spi[1], sck: map.spi[2] };
  let cs = 0, uartUsed = false;
  const boardRows = [], wires = [], blocks = [];
  const row = (label, kind) => {
    let i = boardRows.findIndex((r) => r.label === label);
    if (i < 0) i = boardRows.push({ label, kind }) - 1;
    return i;
  };
  for (const part of parts) {
    const pins = [[part.kind === "Actuator" ? "VCC ← ext. supply" : "VCC", part.kind === "Actuator" ? "ext" : "pwr"], ["GND", "gnd"], ...partPins(part.port)];
    const uartPins = !uartUsed && map.uart && pins.some(([, k]) => k === "tx") ? map.uart : null;
    if (uartPins) uartUsed = true;
    const rows = pins.map(([name, kind]) => {
      let label = fixed[kind];
      if (kind === "cs") label = cs ? gpio.shift() || "—" : map.spi[3], cs++;
      if (kind === "tx") label = uartPins ? uartPins[0] : (gpio.shift() || "—");
      if (kind === "rx") label = uartPins ? uartPins[1] : (gpio.shift() || "—");
      if (kind === "adc") label = adc.shift() || "no ADC";
      if (kind === "gpio") label = gpio.shift() || "—";
      if (kind === "tx" || kind === "rx") label += kind === "tx" ? " (TX)" : " (RX)";
      return { name, kind, board: kind === "ext" ? -1 : row(label, kind) };
    });
    blocks.push({ part, rows });
  }
  const H = 22, top = 40, bx = 10, bw = 230, px = 430, pw = 220;
  let y = top;
  for (const bl of blocks) { bl.y = y; y += (bl.rows.length + 1) * H + 14; }
  const height = Math.max(y, top + (boardRows.length + 1) * H) + 10;
  const by = (i) => top + (i + 1) * H + 6;
  let svg = `<rect x="${bx}" y="${top - 4}" width="${bw}" height="${(boardRows.length + 1) * H + 8}" rx="8" class="wd-box"/>
    <text x="${bx + 10}" y="${top + 12}" class="wd-title">${esc(b.n)}</text>`;
  boardRows.forEach((r, i) => (svg += `<text x="${bx + bw - 10}" y="${by(i) + 4}" text-anchor="end">${esc(r.label)}</text><circle cx="${bx + bw}" cy="${by(i)}" r="3" fill="${wireColor[r.kind]}"/>`));
  for (const bl of blocks) {
    svg += `<rect x="${px}" y="${bl.y - 4}" width="${pw}" height="${(bl.rows.length + 1) * H + 8}" rx="8" class="wd-box"/>
      <text x="${px + 10}" y="${bl.y + 12}" class="wd-title">${esc(bl.part.n)}</text>`;
    bl.rows.forEach((r, i) => {
      const yp = bl.y + (i + 1) * H + 6, yb = by(r.board), c = wireColor[r.kind] || "#d1495b";
      if (r.board < 0) return (svg += `<circle cx="${px}" cy="${yp}" r="3" fill="${c}"/><text x="${px + 10}" y="${yp + 4}">${esc(r.name)}</text>`);
      svg += `<path d="M${bx + bw} ${yb} C ${bx + bw + 110} ${yb}, ${px - 110} ${yp}, ${px} ${yp}" stroke="${c}" stroke-width="2" fill="none" opacity=".8"/>
        <circle cx="${px}" cy="${yp}" r="3" fill="${c}"/><text x="${px + 10}" y="${yp + 4}">${esc(r.name)}</text>`;
    });
  }
  const notes = [];
  if (map === generic) notes.push("Pin names for this board are not mapped yet: labels are generic, use its pinout.");
  if (parts.some((p) => p.kind === "Actuator")) notes.push("Power motors, servos and pumps from a separate supply; share GND with the board.");
  if (blocks.some((bl) => bl.rows.some((r) => r.kind === "sda"))) notes.push("I²C parts share SDA/SCL; check every module has a different address.");
  return `<div class="wiring"><strong>Wiring diagram</strong>
    <svg viewBox="0 0 ${px + pw + 10} ${height}" role="img" aria-label="Wiring from ${esc(b.n)} to selected parts">${svg}</svg>
    <p class="wd-note">Default pins for this board family. Check against your board's pinout before powering on.${notes.map((n) => "<br>" + n).join("")}</p>
    <a class="wirelab-link" href="https://mihirsuthar9978.github.io/wirelab/" target="_blank" rel="noopener">Build the full circuit in Indus Wirelab ↗</a></div>`;
}
