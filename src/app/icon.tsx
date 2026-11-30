import { ImageResponse } from "next/og";

/** App icons for the home screen and the web app manifest: /icon/192 and /icon/512. */
export function generateImageMetadata() {
  return [192, 512].map((n) => ({ id: String(n), size: { width: n, height: n }, contentType: "image/png" }));
}

export default async function Icon({ id }: { id: Promise<string | number> }) {
  const n = Number(await id);
  return new ImageResponse(<Mark size={n} />, { width: n, height: n });
}

export function Mark({ size }: { size: number }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#1f6f5c",
        color: "#ffffff",
        fontSize: size * 0.5,
        fontWeight: 700,
        letterSpacing: -size * 0.02,
      }}
    >
      a<span style={{ color: "#f26b4f" }}>.</span>
    </div>
  );
}
