import React from "react";

/* Shop SVG. Pass `title` for a labelled image; otherwise it is decorative. */
type Props = React.SVGProps<SVGSVGElement> & { title?: string };

const CloseIcon = ({ title, ...props }: Props) => {
  const a11y = title ? { role: "img", "aria-label": title } : { "aria-hidden": true as const };
  return (
    <svg {...a11y} width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}><path d="M5.5 5.5l11 11M16.5 5.5l-11 11" stroke="#111111" strokeWidth="1.83333" strokeLinecap="round"/></svg>
  );
};

export default CloseIcon;
