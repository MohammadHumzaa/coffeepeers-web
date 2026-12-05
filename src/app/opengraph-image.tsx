import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { hero, site } from "@/content/site";

export const alt = `${site.name}: ${site.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const asset = (file: string) => join(process.cwd(), "src/assets", file);

// Read at module load, not inside the handler: with Cache Components, file reads in the
// handler count as uncached I/O and make the image render on every request. Out here
// the route stays static, so the PNG is generated once at build time.
const [mark, medium, bold] = await Promise.all([
  readFile(asset("brand-mark-512.png"), "base64"),
  readFile(asset("fonts/plus-jakarta-sans-latin-500-normal.woff")),
  readFile(asset("fonts/plus-jakarta-sans-latin-700-normal.woff")),
]);

export default function OpengraphImage() {
  const [first, ...rest] = site.tagline.split(". ");

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          background: "#131F2F",
          fontFamily: "Jakarta",
          padding: "0 88px",
          position: "relative",
        }}
      >
        {/* Orange arc, echoing the logo's shoulders */}
        <div
          style={{
            position: "absolute",
            right: -120,
            bottom: -260,
            width: 560,
            height: 560,
            borderRadius: 9999,
            border: "28px solid #D48320",
            opacity: 0.9,
            display: "flex",
          }}
        />
        <div
          style={{
            position: "absolute",
            right: 210,
            top: 70,
            width: 44,
            height: 44,
            borderRadius: 9999,
            background: "#D48320",
            display: "flex",
          }}
        />

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
            {/* eslint-disable-next-line jsx-a11y/alt-text -- rendered to PNG by next/og */}
            <img
              src={`data:image/png;base64,${mark}`}
              width={148}
              height={148}
              style={{ borderRadius: 36 }}
            />
            <div style={{ display: "flex", fontSize: 76, fontWeight: 700, letterSpacing: -1.5 }}>
              <span style={{ color: "#FFFFFF" }}>Coffee</span>
              <span style={{ color: "#D48320" }}>Peers</span>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", marginTop: 64, fontSize: 64, fontWeight: 700, lineHeight: 1.1, letterSpacing: -1.5 }}>
            <span style={{ color: "#FFFFFF" }}>{first}.</span>
            <span style={{ color: "#D48320" }}>{rest.join(". ")}</span>
          </div>
          <div style={{ display: "flex", marginTop: 28, fontSize: 30, fontWeight: 500, color: "#C8D0DB" }}>
            {hero.availability}
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Jakarta", data: medium, style: "normal", weight: 500 },
        { name: "Jakarta", data: bold, style: "normal", weight: 700 },
      ],
    },
  );
}
