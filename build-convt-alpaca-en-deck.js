// build-convt-alpaca-en-deck.js — Convt Alpaca-connection update, general-audience, 5 slides (English).
// Run from repo root:  node build-convt-alpaca-en-deck.js  → decks/convt-alpaca-en.pptx
// Design tokens inlined (Tessera/Convt visual language) so it runs standalone.

const pptxgen = require("pptxgenjs");

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.3 x 7.5
pres.author = "Convt";
pres.title = "Convt — Alpaca connection";

const C = {
  cream100: "F5F4EE", cream50: "FAF9F5", cream200: "EDEBE0",
  ink900: "1F1E1B", ink700: "3D3B36", ink600: "5A5751",
  ink500: "7C7870", ink400: "A8A39A", ink300: "C9C5BC",
  coral500: "D97757", coral600: "C2613F", coral50: "FBF1ED",
  sage500: "6B8E6B", plum500: "8B6B8E", oxblood: "9A3B2E",
};
const FONT = { serif: "Georgia", sans: "Calibri", mono: "Consolas" };
const TOTAL = 5;

const shadow = () => ({ type: "outer", color: "1F1E1B", blur: 18, offset: 4, angle: 90, opacity: 0.06 });

function base() {
  const s = pres.addSlide();
  s.background = { color: C.cream100 };
  return s;
}
function mosaic(s) {
  [
    [11.55, 0.5, C.coral500], [12.1, 0.5, C.cream200],
    [11.55, 1.05, C.ink900], [12.1, 1.05, C.sage500],
  ].forEach(([x, y, c]) => s.addShape(pres.shapes.RECTANGLE, { x, y, w: 0.5, h: 0.5, fill: { color: c }, line: { color: c } }));
}
function eyebrow(s, t) {
  s.addText(t, { x: 0.6, y: 0.55, w: 10.5, h: 0.3, fontFace: FONT.sans, fontSize: 10, color: C.coral600, bold: true, charSpacing: 4, margin: 0 });
}
function headline(s, parts, fs = 34) {
  s.addText(parts, { x: 0.6, y: 1.0, w: 11.6, h: 1.0, fontFace: FONT.serif, fontSize: fs, charSpacing: -1, margin: 0 });
}
function subtitle(s, t, y = 1.95, w = 11.8) {
  s.addText(t, { x: 0.6, y, w, h: 0.8, fontFace: FONT.sans, fontSize: 13, color: C.ink600, italic: true, margin: 0, lineSpacingMultiple: 1.1 });
}
function foot(s, n, ctx) {
  s.addText(`Convt · ${ctx}`, { x: 0.6, y: 7.1, w: 7, h: 0.25, fontFace: FONT.serif, italic: true, fontSize: 10, color: C.ink500, margin: 0 });
  s.addText(`${String(n).padStart(2, "0")} / ${String(TOTAL).padStart(2, "0")}`, { x: 12.4, y: 7.1, w: 0.7, h: 0.25, fontFace: FONT.mono, fontSize: 9, color: C.ink400, align: "right", margin: 0 });
}
// Card with a small accent square + title + body.
function card(s, x, y, w, h, accent, title, body) {
  s.addShape(pres.shapes.RECTANGLE, { x, y, w, h, fill: { color: C.cream50 }, line: { color: C.ink900, width: 0.5, transparency: 92 }, shadow: shadow() });
  s.addShape(pres.shapes.RECTANGLE, { x, y, w: 0.12, h, fill: { color: accent }, line: { color: accent } });
  s.addShape(pres.shapes.RECTANGLE, { x: x + 0.32, y: y + 0.3, w: 0.22, h: 0.22, fill: { color: accent }, line: { color: accent } });
  s.addText(title, { x: x + 0.66, y: y + 0.22, w: w - 0.9, h: 0.4, fontFace: FONT.serif, fontSize: 16, color: C.ink900, margin: 0 });
  s.addText(body, { x: x + 0.32, y: y + 0.72, w: w - 0.6, h: h - 0.9, fontFace: FONT.sans, fontSize: 11.5, color: C.ink600, margin: 0, lineSpacingMultiple: 1.08 });
}

// ───────────────────────── Slide 1 — Title / hero ─────────────────────────
{
  const s = base();
  mosaic(s);
  eyebrow(s, "ALPACA CONNECTION · JUNE 2026 UPDATE");
  headline(s, [
    { text: "From copying on paper, to ", options: { color: C.ink900 } },
    { text: "your own account", options: { color: C.coral600, italic: true } },
    { text: ".", options: { color: C.ink900 } },
  ], 38);
  subtitle(s, "You can now \"mirror\" the AI analyst you follow into your own Alpaca account. Alpaca is a U.S. brokerage — and what we use is its \"paper\" (simulated) account, played with virtual money only.", 2.05, 11.9);

  const stats = [
    ["Alpaca", "The brokerage you link", C.coral500],
    ["AES-256", "Your API keys, encrypted", C.sage500],
    ["1 place", "Keys decrypted in one spot", C.plum500],
    ["$0", "Real money · paper only", C.ink900],
  ];
  const sw = 2.85, gap = 0.3, startX = 0.6, y = 4.05;
  stats.forEach(([num, label, c], i) => {
    const x = startX + i * (sw + gap);
    s.addShape(pres.shapes.RECTANGLE, { x, y, w: sw, h: 1.9, fill: { color: C.cream50 }, line: { color: C.ink900, width: 0.5, transparency: 92 }, shadow: shadow() });
    s.addShape(pres.shapes.RECTANGLE, { x, y, w: sw, h: 0.1, fill: { color: c }, line: { color: c } });
    s.addText(num, { x: x + 0.2, y: y + 0.42, w: sw - 0.4, h: 0.8, fontFace: FONT.mono, fontSize: 26, color: C.ink900, margin: 0 });
    s.addText(label, { x: x + 0.2, y: y + 1.32, w: sw - 0.4, h: 0.4, fontFace: FONT.sans, fontSize: 11, color: C.ink500, margin: 0 });
  });
  foot(s, 1, "At a glance");
}

// ───────────────────────── Slide 2 — How connecting works (flow) ───────────
{
  const s = base();
  eyebrow(s, "HOW IT WORKS");
  headline(s, [
    { text: "Connect → Mirror → ", options: { color: C.ink900 } },
    { text: "Compare → Auto-sync", options: { color: C.coral600, italic: true } },
    { text: ".", options: { color: C.ink900 } },
  ]);
  subtitle(s, "Paste in your Alpaca \"paper account key\" once, and the rest is a single button away.");

  const steps = [
    ["1 · Connect", "Enter your Alpaca paper-account API keys — stored encrypted.", C.ink900],
    ["2 · Mirror", "Preview the analyst's portfolio, then \"Execute\" to place the orders in your account.", C.coral500],
    ["3 · Compare", "See what the analyst wants vs. what you actually hold, side by side.", C.sage500],
    ["4 · Auto-sync", "Each night your account's return is refreshed onto the leaderboard automatically.", C.plum500],
  ];
  const bw = 2.85, bh = 2.6, gap = 0.27, startX = 0.6, y = 3.15;
  steps.forEach(([t, b, c], i) => {
    const x = startX + i * (bw + gap);
    s.addShape(pres.shapes.RECTANGLE, { x, y, w: bw, h: bh, fill: { color: C.cream50 }, line: { color: c, width: 2 }, shadow: shadow() });
    s.addShape(pres.shapes.RECTANGLE, { x, y, w: bw, h: 0.12, fill: { color: c }, line: { color: c } });
    s.addText(t, { x: x + 0.25, y: y + 0.35, w: bw - 0.45, h: 0.5, fontFace: FONT.serif, fontSize: 17, color: C.ink900, margin: 0 });
    s.addText(b, { x: x + 0.25, y: y + 0.95, w: bw - 0.45, h: 1.5, fontFace: FONT.sans, fontSize: 12, color: C.ink600, margin: 0, lineSpacingMultiple: 1.1 });
    if (i < steps.length - 1) {
      s.addShape(pres.shapes.RIGHT_ARROW, { x: x + bw + 0.02, y: y + bh / 2 - 0.13, w: gap - 0.04, h: 0.26, fill: { color: C.ink400 }, line: { color: C.ink400 } });
    }
  });
  s.addText("\"Mirror\" = reflecting the analyst's portfolio into your own account. No real money is involved.", { x: 0.6, y: 6.15, w: 11.8, h: 0.4, fontFace: FONT.sans, fontSize: 11, italic: true, color: C.ink500, margin: 0 });
  foot(s, 2, "Connection flow");
}

// ───────────────────────── Slide 3 — Security (the key "related case") ──────
{
  const s = base();
  eyebrow(s, "SECURITY — THE PROMISE THAT MATTERS MOST");
  headline(s, [
    { text: "Your account keys — ", options: { color: C.ink900 } },
    { text: "even we can't casually read them", options: { color: C.coral600, italic: true } },
    { text: ".", options: { color: C.ink900 } },
  ], 30);
  subtitle(s, "Holding someone's brokerage keys is a serious responsibility. So we handle them \"in one place, briefly, and without a trace.\"");

  const x1 = 0.6, x2 = 6.85, y1 = 2.85, y2 = 4.75, cw = 5.85, ch = 1.75;
  card(s, x1, y1, cw, ch, C.coral500, "Kept in a vault", "Keys are always stored encrypted (AES-256-GCM). The unlock key lives outside the database — so a DB leak alone can't decrypt anything.");
  card(s, x2, y1, cw, ch, C.sage500, "Decrypted in one place", "Only the web app holds the code to unlock keys. No second service ever touches them — minimizing the surface that could leak.");
  card(s, x1, y2, cw, ch, C.plum500, "Return, not your balance", "We never store your raw dollar balance — only the return (%), which the leaderboard already shows publicly.");
  card(s, x2, y2, cw, ch, C.ink900, "Paper only · live trading OFF", "Every trade is simulated (paper). The live-trading switch stays off until legal review — and is never flipped on a whim.");
  s.addText("Going live adds one more layer — dedicated key management (KMS) + scoped tokens + a decryption audit log.", { x: 0.6, y: 6.65, w: 11.8, h: 0.35, fontFace: FONT.sans, fontSize: 11, italic: true, color: C.ink500, margin: 0 });
  foot(s, 3, "Security principles");
}

// ───────────────────────── Slide 4 — Target vs Held + capital ──────────────
{
  const s = base();
  eyebrow(s, "THE SCREEN — TWO THINGS, MADE CLEAR");
  headline(s, [
    { text: "What's wanted vs. ", options: { color: C.ink900 } },
    { text: "what you hold", options: { color: C.coral600, italic: true } },
    { text: ", side by side.", options: { color: C.ink900 } },
  ]);
  subtitle(s, "Information that used to be jumbled in one table is now split left and right. If they differ, one \"Mirror\" lines them up.");

  const x1 = 0.6, x2 = 6.85, y1 = 2.85, y2 = 4.75, cw = 5.85, ch = 1.75;
  card(s, x1, y1, cw, ch, C.coral500, "Left · what the analyst wants", "The analyst's target portfolio — the tickers and their weights (%), shown exactly as intended.");
  card(s, x2, y1, cw, ch, C.sage500, "Right · what you actually hold", "If Alpaca is connected, your real positions, weights, and value. If not, the virtual mirror stands in for it.");
  card(s, x1, y2, cw, ch, C.plum500, "Differences at a glance", "E.g. you switched to Michael but your account still holds the old book → the two sides won't match → just \"Mirror\" to align.");
  card(s, x2, y2, cw, ch, C.ink900, "Set your own starting capital", "The baseline for your return. Everyone's Alpaca starting balance differs, so connected users set it themselves (default $100K).");
  s.addText("Users who don't connect Alpaca still follow along on a virtual $100K, exactly as before — nothing changes for them.", { x: 0.6, y: 6.65, w: 11.8, h: 0.35, fontFace: FONT.sans, fontSize: 11, italic: true, color: C.ink500, margin: 0 });
  foot(s, 4, "Portfolio screen");
}

// ───────────────────────── Slide 5 — Where we are / why it matters ─────────
{
  const s = base();
  mosaic(s);
  eyebrow(s, "WHERE WE ARE · WHY IT MATTERS");
  headline(s, [
    { text: "Trust starts with ", options: { color: C.ink900 } },
    { text: "security", options: { color: C.coral600, italic: true } },
    { text: ".", options: { color: C.ink900 } },
  ]);
  subtitle(s, "Before anyone hands over a real account, it has to be safe. Alpaca connection is the first step in proving that trust in code.");

  const items = [
    ["Now", "The operator + friends and family connect their own Alpaca paper accounts and use it for real — paper only.", C.coral500],
    ["Principles", "Keys encrypted · decrypted in one place · only the return stored · live trading off.", C.sage500],
    ["Next", "As the track record grows, live trading comes only after legal review, with stronger key management — never on a whim.", C.plum500],
  ];
  let y = 3.5;
  items.forEach(([t, b, c]) => {
    s.addShape(pres.shapes.RECTANGLE, { x: 0.6, y, w: 0.22, h: 0.22, fill: { color: c }, line: { color: c } });
    s.addText(t, { x: 1.0, y: y - 0.07, w: 2.2, h: 0.4, fontFace: FONT.serif, fontSize: 17, color: C.ink900, margin: 0 });
    s.addText(b, { x: 3.1, y: y - 0.07, w: 9.2, h: 0.7, fontFace: FONT.sans, fontSize: 12.5, color: C.ink600, margin: 0, lineSpacingMultiple: 1.08 });
    y += 1.05;
  });
  foot(s, 5, "Roadmap");
}

pres.writeFile({ fileName: "decks/convt-alpaca-en.pptx" }).then((n) => console.log("Wrote:", n));
