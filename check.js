// Build check: pin budget + voltage/ADC warnings for the selected board and parts.
// shortcut: pins per interface are typical counts, not per-module datasheet values; upgrade by adding a pin field per part.
function pinsFor(port = "") {
  const p = port.toLowerCase();
  if (p.includes("mipi")) return { csi: 1 };
  if (p.includes("parallel")) return { pins: 10 };
  if (p.includes("i²c") && !p.includes("spi") && !p.includes("uart")) return { i2c: 1 };
  if (p.includes("spi") && !p.includes("i²c")) return { spi: 1 };
  if (p.includes("i²c")) return { i2c: 1 };
  if (p.includes("uart") || p.includes("serial")) return { pins: 2, uart: 1 };
  if (p.includes("i²s")) return { pins: 3 };
  if (p.includes("xyz")) return { pins: 3, adc: 3 };
  if (p.includes("xy")) return { pins: 3, adc: 2 };
  if (p.startsWith("analog")) return { pins: 1, adc: 1 };
  if (p.includes("resistive") || p.includes("phototransistor")) return { pins: 1, adc: 1 };
  if (p.includes("trigger") || p.includes("quadrature") || p.includes("clock / data")) return { pins: 2, echo5v: p.includes("trigger") };
  if (p.includes("stepper") || p.includes("h-bridge") || p.includes("motor driver") || p.includes("reversing")) return { pins: p.includes("uln2003") ? 4 : 3 };
  if (p.includes("uln2003")) return { pins: 4 };
  return { pins: 1 };
}
const fiveVolt = /UNO R3|UNO R4|Mega 2560|Nano \(clone\)|Nano Every|Nano R4|Leonardo|Pro Mini/;
function buildCheck(list) {
  const boardsSel = list.filter((b) => b.kind === "Board");
  const parts = list.filter((b) => b.kind === "Sensor" || b.kind === "Actuator");
  if (boardsSel.length !== 1 || !parts.length)
    return parts.length && boardsSel.length !== 1
      ? `<div class="build-check"><strong>Build check</strong><p>Select exactly one board to check these parts against.</p></div>`
      : "";
  const b = boardsSel[0];
  const n = parts.map((x) => pinsFor(x.port));
  const sum = (k) => n.reduce((t, x) => t + (x[k] || 0), 0);
  const i2c = sum("i2c"), spi = sum("spi");
  const pins = sum("pins") + (i2c ? 2 : 0) + (spi ? 3 + spi : 0);
  const linux = b.f === "Raspberry Pi" || b.f === "Linux SBC";
  const is5 = fiveVolt.test(b.n);
  const warn = [];
  if (pins > b.gn) warn.push(`Needs about ${pins} GPIO but ${esc(b.n)} has ${b.gn}. Use an I/O expander or a bigger board.`);
  if (linux && sum("adc")) warn.push(`${sum("adc")} analog input(s) needed, but this board has no ADC. Add an ADS1115 (I²C).`);
  if (sum("csi") && !linux) warn.push("MIPI CSI camera needs a board with a camera connector (e.g. Raspberry Pi).");
  if (!is5 && n.some((x) => x.echo5v)) warn.push("Ultrasonic echo pin outputs 5V; this is a 3.3V board. Use a voltage divider.");
  if (is5 && i2c) warn.push("5V board with I²C parts: bare 3.3V sensors need a level shifter (most breakout modules include one, check yours).");
  if (!is5 && !linux && b.f !== "Robot controller") warn.push("3.3V logic: 5V-only modules need level shifting on their signal pins.");
  const pct = Math.min(100, Math.round((pins / b.gn) * 100));
  return `<div class="build-check">
    <strong>Build check · ${esc(b.n)} + ${parts.length} part(s)</strong>
    <div class="meter${pins > b.gn ? " over" : ""}"><span style="width:${pct}%"></span></div>
    <p>~${pins} of ${b.gn} GPIO used${i2c ? ` · ${i2c} on shared I²C bus (2 pins)` : ""}${spi ? ` · ${spi} on SPI (3 + ${spi} CS)` : ""} · ${is5 ? "5V" : "3.3V"} logic</p>
    ${warn.length ? `<ul>${warn.map((w) => `<li>${w}</li>`).join("")}</ul>` : "<p class=\"ok\">No conflicts found.</p>"}
  </div>`;
}
