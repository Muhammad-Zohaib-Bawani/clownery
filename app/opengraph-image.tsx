import { ImageResponse } from "next/og";
import { SITE } from "@/lib/config";

export const alt = SITE.name;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Default share image for every page. Replace with app/opengraph-image.png to use a photo instead.
export default function OG() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#000", color: "#fff", padding: 80, border: "24px solid #fff" }}>
        <div style={{ fontSize: 150, fontWeight: 900, letterSpacing: -6, textTransform: "" }}>{`${SITE.name}.`}</div>
        <div style={{ fontSize: 48, fontWeight: 700 }}>{SITE.tagline}</div>
      </div>
    ),
    size,
  );
}
