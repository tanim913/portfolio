import { ImageResponse } from "next/og";

export const alt = "K. M. Azizullah Tanim, software developer: Odoo and full stack";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Share card for every page: a dark star-field look that matches the site.
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "radial-gradient(circle at 78% 22%, #16233a 0%, #05070b 62%)", color: "#e8edf5" }}>
        <div style={{ display: "flex", fontSize: 28, letterSpacing: 6, color: "#7f93b2" }}>DHAKA · 23.81° N 90.41° E</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 92, fontWeight: 700, lineHeight: 1.05 }}>K. M. Azizullah Tanim</div>
          <div style={{ display: "flex", fontSize: 40, marginTop: 22, color: "#a9b8d0" }}>Software developer · Odoo and full stack</div>
        </div>
        <div style={{ display: "flex", fontSize: 28, color: "#7f93b2" }}>azizullah-tanim.vercel.app</div>
      </div>
    ),
    size,
  );
}
