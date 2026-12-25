import { ImageResponse } from "next/og";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: "100%",
          height: "100%",
          background: "#164d3b",
          borderRadius: 16,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 48,
            height: 48,
            border: "4px solid white",
            borderRadius: "50%",
          }}
        >
          <div
            style={{
              width: 28,
              height: 28,
              background: "linear-gradient(to bottom, #d9ef86 50%, white 50%)",
              clipPath: "polygon(94% 6%, 66% 66%, 6% 94%, 34% 34%)",
            }}
          />
        </div>
      </div>
    ),
    size,
  );
}
