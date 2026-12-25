import React from "react";

/* Shop SVG. Pass `title` for a labelled image; otherwise it is decorative. */
type Props = React.SVGProps<SVGSVGElement> & { title?: string };

const FreeIcon = ({ title, ...props }: Props) => {
  const a11y = title ? { role: "img", "aria-label": title } : { "aria-hidden": true as const };
  return (
    <svg {...a11y} preserveAspectRatio="none" overflow="visible" style={{ display: "block" }} width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <g>
    <path d="M2.5 5.83333L10 10.8333L17.5 5.83333M2.5 5H17.5V15H2.5V5Z" strokeWidth="1.5" strokeLinejoin="round" stroke="#111111"/>
    </g>
    </svg>
  );
};

export default FreeIcon;
