import React from "react";

/* Shop SVG. Pass `title` for a labelled image; otherwise it is decorative. */
type Props = React.SVGProps<SVGSVGElement> & { title?: string };

const ArrowWhiteIcon = ({ title, ...props }: Props) => {
  const a11y = title ? { role: "img", "aria-label": title } : { "aria-hidden": true as const };
  return (
    <svg {...a11y} preserveAspectRatio="none" overflow="visible" style={{ display: "block" }} width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <g>
    <path d="M3.6 9H13.5M9.9 4.5L14.4 9L9.9 13.5" strokeWidth="1.62" strokeLinecap="round" strokeLinejoin="round" stroke="#FFFFFF"/>
    </g>
    </svg>
  );
};

export default ArrowWhiteIcon;
