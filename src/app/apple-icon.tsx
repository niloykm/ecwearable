import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#09090B",
          border: "4px solid #27272A",
          borderRadius: 28,
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 24,
            right: 24,
            width: 16,
            height: 16,
            borderRadius: 3,
            backgroundColor: "#10B981",
          }}
        />
        <div
          style={{
            display: "flex",
            fontSize: 78,
            fontWeight: 900,
            letterSpacing: "-0.06em",
            color: "#FAFAFA",
            lineHeight: 1,
          }}
        >
          EC
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 14,
            fontWeight: 600,
            letterSpacing: "0.24em",
            color: "#A1A1AA",
            marginTop: 8,
          }}
        >
          LAB
        </div>
      </div>
    ),
    { ...size }
  );
}
