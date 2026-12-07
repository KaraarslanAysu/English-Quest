
import type { CSSProperties } from "react";

const balloonGradients = [
  "linear-gradient(135deg, #f8eafa 5%, #d5c1e8 55%, #bca8d5)",
  "linear-gradient(135deg, #f0f9fc 5%, #c2dce9 55%, #a3c3d8)",
  "linear-gradient(135deg, #fff0f3 5%, #e7c7d2 55%, #d1a9bc)",
  "linear-gradient(135deg, #f3f0fc 5%, #d0c9e8 55%, #b6afd5)",
  "linear-gradient(135deg, #f1fbfc 5%, #c8e1e5 55%, #a9cbd2)",
  "linear-gradient(135deg, #ffe7f2 5%, #e9b8d2 55%, #cf91b7)",
  "linear-gradient(135deg, #fce6ff 5%, #e2b8ee 55%, #c48bd8)",
  "linear-gradient(135deg, #e9f7e9 5%, #b9dfbd 55%, #91c99a)",
];

const balloons = [
  { number: 12, left: 3, duration: 5.8, delay: -2.1, scale: 0.88 },
  { number: 45, left: 15, duration: 7.2, delay: -5.3, scale: 1.05 },
  { number: 8, left: 27, duration: 5.2, delay: -1.4, scale: 0.78 },
  { number: 72, left: 39, duration: 6.5, delay: -4.2, scale: 1.08 },
  { number: 31, left: 52, duration: 5.6, delay: -3.1, scale: 0.92 },
  { number: 56, left: 65, duration: 7.1, delay: -6.2, scale: 1.12 },
  { number: 19, left: 77, duration: 5.4, delay: -2.8, scale: 0.84 },
  { number: 83, left: 89, duration: 6.8, delay: -4.8, scale: 0.96 },
  { number: 24, left: 9, duration: 6.3, delay: -3.7, scale: 0.82 },
  { number: 61, left: 21, duration: 5.5, delay: -5.1, scale: 1.02 },
  { number: 37, left: 34, duration: 7.3, delay: -1.8, scale: 0.9 },
  { number: 92, left: 46, duration: 5.9, delay: -4.5, scale: 1.1 },
  { number: 15, left: 59, duration: 6.7, delay: -2.5, scale: 0.86 },
  { number: 48, left: 71, duration: 5.3, delay: -3.9, scale: 1.04 },
  { number: 76, left: 83, duration: 7.0, delay: -5.7, scale: 0.94 },
  { number: 29, left: 95, duration: 6.1, delay: -1.2, scale: 0.8 },
];

export default function NumberBalloonsPreview() {
  return (
    <div className="number-preview-stage" aria-hidden="true">
      {balloons.map((balloon, index) => {
        const style = {
          "--preview-left": `${balloon.left}%`,
          "--preview-duration": `${balloon.duration}s`,
          "--preview-delay": `${balloon.delay}s`,
          "--preview-scale": balloon.scale,
          background: balloonGradients[index % balloonGradients.length],
        } as CSSProperties;

        return (
          <div
            key={index}
            className="number-preview-balloon"
            style={style}
          >
            <span className="number-preview-shine" />
            <span className="number-preview-glitter" />

            <span className="number-preview-number">
              {balloon.number}
            </span>
          </div>
        );
      })}
    </div>
  );
}
