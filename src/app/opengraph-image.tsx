import { ImageResponse } from "next/og";

export const alt = "Brand Shoes Syria — Footwear in Damascus";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px",
          backgroundColor: "#101010",
          backgroundImage:
            "radial-gradient(70% 100% at 90% 10%, rgba(198,164,106,0.45), rgba(16,16,16,0) 60%)",
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 999,
              background: "#C6A46A",
              color: "#1a1408",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 26,
              fontWeight: 800,
            }}
          >
            BS
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: 30, fontWeight: 800, letterSpacing: 2 }}>BRAND SHOES</span>
            <span style={{ fontSize: 16, color: "#D0AF78", letterSpacing: 6 }}>SYRIA · DAMASCUS</span>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <span style={{ fontSize: 84, fontWeight: 800, letterSpacing: -3, lineHeight: 1 }}>
            STEP INTO YOUR STYLE.
          </span>
          <span style={{ fontSize: 28, color: "rgba(255,255,255,0.72)" }}>
            Men&apos;s · Women&apos;s · Sports · Casual footwear in Damascus
          </span>
        </div>
        <div style={{ display: "flex", gap: 12 }}>
          <div style={{ height: 6, width: 220, background: "#C6A46A", borderRadius: 99 }} />
          <div style={{ height: 6, width: 60, background: "rgba(255,255,255,0.2)", borderRadius: 99 }} />
        </div>
      </div>
    ),
    { ...size },
  );
}
