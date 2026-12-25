import React from "react";

/* Shop SVG. Pass `title` for a labelled image; otherwise it is decorative. */
type Props = React.SVGProps<SVGSVGElement> & { title?: string };

const DropsIcon = ({ title, ...props }: Props) => {
  const a11y = title ? { role: "img", "aria-label": title } : { "aria-hidden": true as const };
  return (
    <svg {...a11y} preserveAspectRatio="none" overflow="visible" style={{ display: "block" }} width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <g>
    <path d="M2.5 10V3.33333H9.16667L17.5 11.6667L10.8333 18.3333L2.5 10Z" strokeWidth="1.5" strokeLinejoin="round" stroke="#111111"/>
    <path d="M6.25 8.33333C6.94036 8.33333 7.5 7.77369 7.5 7.08333C7.5 6.39298 6.94036 5.83333 6.25 5.83333C5.55964 5.83333 5 6.39298 5 7.08333C5 7.77369 5.55964 8.33333 6.25 8.33333Z" fill="#111111"/>
    </g>
    </svg>
  );
};

export default DropsIcon;
