/* Rows of colored tags, after the strips under the Essentially W newsletter header (Figma 1955:1544). The tags are the
   shop's own lines, never team or player names. Decorative and still: hidden from screen readers. */

import React from "react";
import styles from "./shop.module.css";

const TAGS: [text: string, background: string, color: string][] = [
  ["Certified Baller", "#f74600", "#ffffff"],
  ["Her Game", "#3c286e", "#f2a900"],
  ["Not a Phase", "#1f5f4a", "#d7f25c"],
  ["The Crown", "#c8102e", "#ffffff"],
  ["Hoop Queen", "#f2c230", "#1e1e1e"],
  ["Get Your Shots Up", "#0c4a8a", "#9fd8ff"],
  ["Born to Ball", "#fef8ed", "#1e1e1e"],
  ["Fearless", "#6e263d", "#ffb59b"],
  ["Trick or Three", "#2b2b2b", "#ff7a42"],
  ["It's Her Moment", "#86cebc", "#10312a"],
  ["She Came to Play", "#5a2d81", "#ffffff"],
  ["Homegrown Hoops", "#8a4b2a", "#ffe2c2"],
];

export default function Ribbon({ rows = 3 }: { rows?: number }) {
  return (
    <div className={styles.ribbon} aria-hidden="true">
      {Array.from({ length: rows }, (_, r) => {
        const from = (r * 5) % TAGS.length;
        const row = [...TAGS.slice(from), ...TAGS.slice(0, from)];
        return (
          <div key={r} className={styles.ribbonRow}>
            {[...row, ...row].map(([text, background, color], i) => (
              <span key={i} style={{ background, color }}>
                {text}
              </span>
            ))}
          </div>
        );
      })}
    </div>
  );
}
