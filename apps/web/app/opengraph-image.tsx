// Link-preview (OG) card — before this existed, scrapers (KakaoTalk, Slack,
// iMessage) grabbed the first prominent <img> on the landing page, which was
// Warren's persona photo. This route is picked up by the App Router file
// convention and injected as og:image on every page.

import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "Convt — One-click AI fund manager";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Persona accents: warren(ink) · cathie(coral) · ray(plum) · peter(sage) · michael(oxblood)
const ACCENTS = ["#1F1E1B", "#D97757", "#8B6B8E", "#6B8E6B", "#9A3B2E"];

export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          background: "#F5F4EE",
          position: "relative",
        }}
      >
        {/* corner mosaic (matches the deck/brand motif) */}
        <div style={{ position: "absolute", top: 48, right: 108, width: 44, height: 44, background: "#D97757", display: "flex" }} />
        <div style={{ position: "absolute", top: 48, right: 56, width: 44, height: 44, background: "#EDEBE0", display: "flex" }} />
        <div style={{ position: "absolute", top: 100, right: 108, width: 44, height: 44, background: "#1F1E1B", display: "flex" }} />
        <div style={{ position: "absolute", top: 100, right: 56, width: 44, height: 44, background: "#6B8E6B", display: "flex" }} />

        <div
          style={{
            fontSize: 30,
            letterSpacing: 10,
            color: "#C2613F",
            fontWeight: 700,
            marginBottom: 18,
          }}
        >
          CONVT.XYZ
        </div>
        <div
          style={{
            fontSize: 96,
            fontWeight: 700,
            color: "#1F1E1B",
            letterSpacing: -3,
            marginBottom: 20,
          }}
        >
          Convt
        </div>
        <div
          style={{
            fontSize: 40,
            color: "#5A5751",
            textAlign: "center",
            marginBottom: 44,
          }}
        >
          Five AI fund managers. One click to follow.
        </div>

        {/* five persona accent dots */}
        <div style={{ display: "flex", gap: 22 }}>
          {ACCENTS.map((c) => (
            <div
              key={c}
              style={{
                width: 28,
                height: 28,
                borderRadius: 999,
                background: c,
                display: "flex",
              }}
            />
          ))}
        </div>

        <div
          style={{
            position: "absolute",
            bottom: 42,
            fontSize: 24,
            color: "#7C7870",
            display: "flex",
          }}
        >
          Built to disagree · Paper trading · Not investment advice
        </div>
      </div>
    ),
    { ...size },
  );
}
