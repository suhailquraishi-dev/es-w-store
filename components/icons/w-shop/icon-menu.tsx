import React from "react";

/* Shop SVG. Pass `title` for a labelled image; otherwise it is decorative. */
type Props = React.SVGProps<SVGSVGElement> & { title?: string };

const MenuIcon = ({ title, ...props }: Props) => {
  const a11y = title ? { role: "img", "aria-label": title } : { "aria-hidden": true as const };
  return (
    <svg {...a11y} width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}><path d="M3.667 6.417h14.666M3.667 11h14.666M3.667 15.583h14.666" stroke="#111111" strokeWidth="1.83333" strokeLinecap="round"/></svg>
  );
};

export default MenuIcon;
