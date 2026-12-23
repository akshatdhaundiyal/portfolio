import React from "react";
import { ImageResponse } from "next/og";

// The same ":)" as icon.svg, as the PNG phones want for a home screen (they round the corners themselves)
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <svg width="180" height="180" viewBox="0 0 64 64">
        <rect width="64" height="64" fill="#1d2421" />
        <circle cx="21" cy="22" r="5" fill="#f4ede2" />
        <circle cx="21" cy="42" r="5" fill="#f4ede2" />
        <path d="M37 14Q54 32 37 50" fill="none" stroke="#f4ede2" strokeWidth="6" strokeLinecap="round" />
      </svg>
    ),
    size,
  );
}
