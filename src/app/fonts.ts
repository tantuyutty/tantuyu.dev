import { Instrument_Serif, Noto_Serif_TC } from "next/font/google";

export const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal"],
  variable: "--font-instrument-serif",
  adjustFontFallback: false,
});

export const notoSerifTC = Noto_Serif_TC({
  weight: "400",
  style: ["normal"],
  variable: "--font-noto-serif-tc",
  adjustFontFallback: false,
  preload: false,
});
