import React from "react";

/* Shop SVG. Pass `title` for a labelled image; otherwise it is decorative. */
type Props = React.SVGProps<SVGSVGElement> & { title?: string };

const ChevronIcon = ({ title, ...props }: Props) => {
  const a11y = title ? { role: "img", "aria-label": title } : { "aria-hidden": true as const };
  return (
    <svg {...a11y} width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}><path d="M7 4.5L11.5 9L7 13.5" stroke="#111111" strokeWidth="1.62" strokeLinecap="round" strokeLinejoin="round"/></svg>
  );
};

export default ChevronIcon;
