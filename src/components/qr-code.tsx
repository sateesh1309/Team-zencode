import { useMemo } from "react";
import { encodeQR } from "@/lib/qr";

export function QRCode({
  value,
  size = 168,
  className = "",
}: {
  value: string;
  size?: number;
  className?: string;
}) {
  const matrix = useMemo(() => {
    try {
      return encodeQR(value);
    } catch {
      return null;
    }
  }, [value]);

  if (!matrix) return null;
  const n = matrix.length;
  const quiet = 2;
  const total = n + quiet * 2;

  return (
    <svg
      role="img"
      aria-label={`QR code for ${value}`}
      viewBox={`0 0 ${total} ${total}`}
      width={size}
      height={size}
      className={`rounded-xl bg-white ${className}`}
      shapeRendering="crispEdges"
    >
      <rect width={total} height={total} fill="white" />
      {matrix.map((row, r) =>
        row.map((on, c) =>
          on ? (
            <rect
              key={`${r}-${c}`}
              x={c + quiet}
              y={r + quiet}
              width={1}
              height={1}
              fill="#102A43"
            />
          ) : null,
        ),
      )}
    </svg>
  );
}
