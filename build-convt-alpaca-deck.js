// build-convt-alpaca-deck.js — Convt Alpaca-connection update, general-audience, 5 slides.
// Run from repo root:  node build-convt-alpaca-deck.js  → decks/convt-alpaca.pptx
// Design tokens inlined (Tessera/Convt visual language) so it runs standalone.

const pptxgen = require("pptxgenjs");

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.3 x 7.5
pres.author = "Convt";
pres.title = "Convt — Alpaca 연결";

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
  eyebrow(s, "ALPACA 연결 · 2026년 6월 업데이트");
  headline(s, [
    { text: "가상 따라하기에서, ", options: { color: C.ink900 } },
    { text: "내 증권계좌", options: { color: C.coral600, italic: true } },
    { text: "로.", options: { color: C.ink900 } },
  ], 40);
  subtitle(s, "이제 팔로우한 AI 애널리스트의 포트폴리오를 내 Alpaca 계좌에 실제로 \"미러링\"할 수 있습니다. Alpaca는 미국의 증권 중개 서비스 — 단, 우리가 쓰는 건 가짜 돈으로 굴리는 \"페이퍼(모의)\" 계좌입니다.", 2.05, 11.9);

  const stats = [
    ["Alpaca", "연결하는 모의 증권계좌", C.coral500],
    ["AES-256", "API 키 암호화 저장", C.sage500],
    ["1곳", "키 해독은 오직 한 곳", C.plum500],
    ["$0", "실제 돈 · 페이퍼 전용", C.ink900],
  ];
  const sw = 2.85, gap = 0.3, startX = 0.6, y = 4.05;
  stats.forEach(([num, label, c], i) => {
    const x = startX + i * (sw + gap);
    s.addShape(pres.shapes.RECTANGLE, { x, y, w: sw, h: 1.9, fill: { color: C.cream50 }, line: { color: C.ink900, width: 0.5, transparency: 92 }, shadow: shadow() });
    s.addShape(pres.shapes.RECTANGLE, { x, y, w: sw, h: 0.1, fill: { color: c }, line: { color: c } });
    s.addText(num, { x: x + 0.2, y: y + 0.42, w: sw - 0.4, h: 0.8, fontFace: FONT.mono, fontSize: 26, color: C.ink900, margin: 0 });
    s.addText(label, { x: x + 0.2, y: y + 1.32, w: sw - 0.4, h: 0.4, fontFace: FONT.sans, fontSize: 11, color: C.ink500, margin: 0 });
  });
  foot(s, 1, "한눈에 보기");
}

// ───────────────────────── Slide 2 — How connecting works (flow) ───────────
{
  const s = base();
  eyebrow(s, "어떻게 작동하나");
  headline(s, [
    { text: "연결 → 미러 → ", options: { color: C.ink900 } },
    { text: "비교 → 자동 동기화", options: { color: C.coral600, italic: true } },
    { text: ".", options: { color: C.ink900 } },
  ]);
  subtitle(s, "Alpaca에서 발급받은 \"모의 계좌 키\"를 한 번 붙여 넣으면, 나머지는 버튼 하나로 이어집니다.");

  const steps = [
    ["1 · 연결", "Alpaca 모의계좌의 API 키를 입력 — 암호화되어 저장됩니다", C.ink900],
    ["2 · 미러", "팔로우한 애널리스트의 포트폴리오를 미리보기 → \"실행\"하면 내 계좌에 주문", C.coral500],
    ["3 · 비교", "애널리스트가 원하는 것 vs 내가 실제 보유한 것을 나란히 확인", C.sage500],
    ["4 · 동기화", "매일 밤 자동으로 내 계좌 수익률을 리더보드에 갱신", C.plum500],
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
  s.addText("\"미러(mirror)\" = 애널리스트의 포트폴리오를 내 계좌에 똑같이 비추는 것. 실제 돈은 들어가지 않습니다.", { x: 0.6, y: 6.15, w: 11.8, h: 0.4, fontFace: FONT.sans, fontSize: 11, italic: true, color: C.ink500, margin: 0 });
  foot(s, 2, "연결 흐름");
}

// ───────────────────────── Slide 3 — Security (the key "related case") ──────
{
  const s = base();
  eyebrow(s, "보안 — 가장 중요한 약속");
  headline(s, [
    { text: "당신의 계좌 키는, ", options: { color: C.ink900 } },
    { text: "우리도 함부로 못 봅니다", options: { color: C.coral600, italic: true } },
    { text: ".", options: { color: C.ink900 } },
  ]);
  subtitle(s, "증권계좌 키를 맡는다는 건 큰 책임입니다. 그래서 \"한 곳에서만, 잠깐만, 흔적 없이\" 다루도록 설계했습니다.");

  const x1 = 0.6, x2 = 6.85, y1 = 2.85, y2 = 4.75, cw = 5.85, ch = 1.75;
  card(s, x1, y1, cw, ch, C.coral500, "금고에 넣어 보관", "키는 항상 암호화(AES-256-GCM)된 채 저장. 암호를 푸는 열쇠는 DB가 아니라 별도 환경에 — DB만 새도 해독 불가.");
  card(s, x2, y1, cw, ch, C.sage500, "해독은 단 한 곳", "키를 푸는 코드는 웹 한 곳에만 존재. 두 번째 서비스는 키를 절대 만지지 않습니다 — 샐 수 있는 면을 최소화.");
  card(s, x1, y2, cw, ch, C.plum500, "잔고가 아니라 수익률만", "달러 잔고 원본은 저장하지 않고, 리더보드가 어차피 공개하는 \"수익률(%)\"만 보관합니다.");
  card(s, x2, y2, cw, ch, C.ink900, "페이퍼 전용 · 실거래 OFF", "모든 거래는 모의(paper) 전용. 실거래 스위치는 법률 검토 전까지 꺼져 있고, 절대 임의로 켜지 않습니다.");
  s.addText("실거래로 갈 땐 한 단계 더 — 전용 키 관리(KMS) + 범위가 제한된 토큰 + 해독 감사 로그로 업그레이드합니다.", { x: 0.6, y: 6.65, w: 11.8, h: 0.35, fontFace: FONT.sans, fontSize: 11, italic: true, color: C.ink500, margin: 0 });
  foot(s, 3, "보안 원칙");
}

// ───────────────────────── Slide 4 — Target vs Held + capital ──────────────
{
  const s = base();
  eyebrow(s, "화면 — 두 가지를 또렷하게");
  headline(s, [
    { text: "원하는 것 vs ", options: { color: C.ink900 } },
    { text: "내가 가진 것", options: { color: C.coral600, italic: true } },
    { text: ", 나란히.", options: { color: C.ink900 } },
  ]);
  subtitle(s, "한 표에 섞여 헷갈리던 정보를 좌·우로 갈랐습니다. 차이가 보이면 \"미러\" 한 번으로 맞추면 됩니다.");

  const x1 = 0.6, x2 = 6.85, y1 = 2.85, y2 = 4.75, cw = 5.85, ch = 1.75;
  card(s, x1, y1, cw, ch, C.coral500, "왼쪽 · 애널리스트가 원하는 것", "팔로우한 애널리스트의 목표 포트폴리오 — 종목과 비중(%)을 그대로 보여줍니다.");
  card(s, x2, y1, cw, ch, C.sage500, "오른쪽 · 내가 실제 보유한 것", "Alpaca를 연결했으면 진짜 보유 종목·비중·평가액. 안 했으면 가상 미러가 그 자리를 대신합니다.");
  card(s, x1, y2, cw, ch, C.plum500, "차이가 한눈에", "예: 마이클로 갈아탔는데 계좌엔 아직 옛 포트폴리오가 있으면 좌우가 어긋나 보입니다 → \"미러\"로 정렬.");
  card(s, x2, y2, cw, ch, C.ink900, "시작 자본 직접 설정", "수익률의 기준점. 사람마다 Alpaca 시작 잔고가 달라서, 연결한 사람은 직접 입력(기본 $100K).");
  s.addText("Alpaca를 연결하지 않은 사용자는 기존처럼 가상 $100K로 똑같이 따라갑니다 — 달라지는 건 없습니다.", { x: 0.6, y: 6.65, w: 11.8, h: 0.35, fontFace: FONT.sans, fontSize: 11, italic: true, color: C.ink500, margin: 0 });
  foot(s, 4, "포트폴리오 화면");
}

// ───────────────────────── Slide 5 — Where we are / why it matters ─────────
{
  const s = base();
  mosaic(s);
  eyebrow(s, "현재 위치 · 왜 중요한가");
  headline(s, [
    { text: "신뢰는 ", options: { color: C.ink900 } },
    { text: "보안에서", options: { color: C.coral600, italic: true } },
    { text: " 나옵니다.", options: { color: C.ink900 } },
  ]);
  subtitle(s, "사람들이 진짜 계좌를 맡기려면, 먼저 안전해야 합니다. Alpaca 연결은 그 신뢰를 코드로 증명하는 첫 단계입니다.");

  const items = [
    ["지금", "운영자 본인 + 친구·가족이 자신의 Alpaca 모의계좌를 연결해 실사용 — 페이퍼 전용", C.coral500],
    ["원칙", "키는 암호화 보관 · 해독은 한 곳 · 저장은 수익률만 · 실거래는 꺼짐", C.sage500],
    ["다음", "트랙레코드가 쌓이면, 실거래는 항상 법률 검토 뒤 더 강한 키 관리로 — 함부로 켜지 않습니다", C.plum500],
  ];
  let y = 3.5;
  items.forEach(([t, b, c]) => {
    s.addShape(pres.shapes.RECTANGLE, { x: 0.6, y, w: 0.22, h: 0.22, fill: { color: c }, line: { color: c } });
    s.addText(t, { x: 1.0, y: y - 0.07, w: 2.2, h: 0.4, fontFace: FONT.serif, fontSize: 17, color: C.ink900, margin: 0 });
    s.addText(b, { x: 3.1, y: y - 0.07, w: 9.2, h: 0.7, fontFace: FONT.sans, fontSize: 12.5, color: C.ink600, margin: 0, lineSpacingMultiple: 1.08 });
    y += 1.05;
  });
  foot(s, 5, "로드맵");
}

pres.writeFile({ fileName: "decks/convt-alpaca.pptx" }).then((n) => console.log("Wrote:", n));
