import React from "react";

/* Shop SVG. Pass `title` for a labelled image; otherwise it is decorative. */
type Props = React.SVGProps<SVGSVGElement> & { title?: string };

const GuestIcon = ({ title, ...props }: Props) => {
  const a11y = title ? { role: "img", "aria-label": title } : { "aria-hidden": true as const };
  return (
    <svg {...a11y} preserveAspectRatio="none" overflow="visible" style={{ display: "block" }} width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <g>
    <path d="M13.5 8C13.5 9.933 11.933 11.5 10 11.5C8.067 11.5 6.5 9.933 6.5 8C6.5 6.067 8.067 4.5 10 4.5C11.933 4.5 13.5 6.067 13.5 8Z" strokeWidth="1.8" stroke="#595959"/>
    <path d="M3.5 20C4.1 16.4 6.8 14.5 10 14.5C11.3 14.5 12.5 14.8 13.5 15.4" strokeWidth="1.8" strokeLinecap="round" stroke="#595959"/>
    <path d="M15 18L17 20L21 15.5" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" stroke="#595959"/>
    </g>
    </svg>
  );
};

export default GuestIcon;
