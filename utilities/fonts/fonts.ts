import { Roboto, Roboto_Condensed } from "next/font/google";

/* Shared UI fonts: Roboto (body) and Roboto Condensed (labels, buttons). */

export const roboto = Roboto({
  subsets: ["latin"],
  weight: ["400", "500", "700", "900"],
  display: "swap",
  variable: "--play-roboto",
});

export const robotoCondensed = Roboto_Condensed({
  subsets: ["latin"],
  weight: ["700", "800", "900"],
  display: "swap",
  variable: "--play-roboto-condensed",
});
