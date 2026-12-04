import { ImageResponse } from "next/og";

export const alt =
  "ECWEARABLE — Engineered Everyday Garments & Technical Wearables";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

const SPEC_CARDS = [
  { label: "DENSITY", value: "280 GSM French Terry" },
  { label: "PROTECTION", value: "DWR 3-Layer Ripstop" },
  { label: "THERMAL", value: "18.5u Merino Wool" },
  { label: "HARDWARE", value: "500D Cordura & Fidlock" },
];

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#09090B",
          color: "#FAFAFA",
          padding: "56px 64px",
          border: "2px solid #27272A",
          fontFamily: "sans-serif",
        }}
      >
        {/* Top Bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderBottom: "1px solid #27272A",
            paddingBottom: "24px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <div
              style={{
                width: "12px",
                height: "12px",
                borderRadius: "9999px",
                backgroundColor: "#34D399",
              }}
            />
            <span
              style={{
                fontSize: "18px",
                letterSpacing: "0.18em",
                color: "#D4D4D8",
                fontWeight: 600,
              }}
            >
              SS26 TECHNICAL LAB // SYSTEM RELEASE 04
            </span>
          </div>

          <span
            style={{
              fontSize: "16px",
              letterSpacing: "0.14em",
              color: "#A1A1AA",
              border: "1px solid #27272A",
              padding: "6px 14px",
            }}
          >
            INCH / CM · BDT / USD
          </span>
        </div>

        {/* Center Hero */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "18px",
            marginTop: "12px",
          }}
        >
          <div
            style={{
              fontSize: "84px",
              fontWeight: 900,
              letterSpacing: "-0.04em",
              lineHeight: 1,
              color: "#FFFFFF",
            }}
          >
            ECWEARABLE
          </div>
          <div
            style={{
              fontSize: "28px",
              fontWeight: 500,
              lineHeight: 1.35,
              color: "#A1A1AA",
              maxWidth: "880px",
            }}
          >
            Engineered Everyday Garments &amp; Technical Wearables. Built for daily transit and training.
          </div>
        </div>

        {/* Bottom Spec Matrix & Domain */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "24px",
          }}
        >
          <div
            style={{
              display: "flex",
              gap: "16px",
            }}
          >
            {SPEC_CARDS.map((card) => (
              <div
                key={card.label}
                style={{
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                  gap: "6px",
                  backgroundColor: "#18181B",
                  border: "1px solid #27272A",
                  padding: "16px 18px",
                }}
              >
                <span
                  style={{
                    fontSize: "13px",
                    letterSpacing: "0.14em",
                    color: "#71717A",
                    fontWeight: 600,
                  }}
                >
                  {card.label}
                </span>
                <span
                  style={{
                    fontSize: "18px",
                    color: "#FAFAFA",
                    fontWeight: 700,
                  }}
                >
                  {card.value}
                </span>
              </div>
            ))}
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              borderTop: "1px solid #27272A",
              paddingTop: "18px",
              fontSize: "16px",
              letterSpacing: "0.1em",
              color: "#71717A",
            }}
          >
            <span>ENGINEERED APPAREL &amp; TECHNICAL ATELIER</span>
            <span style={{ color: "#34D399", fontWeight: 700 }}>
              ecwearable.vercel.app
            </span>
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
