import React from "react";

/* Shop SVG. Pass `title` for a labelled image; otherwise it is decorative. */
type Props = React.SVGProps<SVGSVGElement> & { title?: string };

const SearchIcon = ({ title, ...props }: Props) => {
  const a11y = title ? { role: "img", "aria-label": title } : { "aria-hidden": true as const };
  return (
    <svg {...a11y} preserveAspectRatio="none" overflow="visible" style={{ display: "block" }} width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <g>
    <path d="M16.5 10.0833C16.5 13.6272 13.6272 16.5 10.0833 16.5C6.53951 16.5 3.66667 13.6272 3.66667 10.0833C3.66667 6.53951 6.53951 3.66667 10.0833 3.66667C13.6272 3.66667 16.5 6.53951 16.5 10.0833Z" strokeWidth="1.83333" stroke="#111111"/>
    <g>
    <path d="M18.3333 18.3333L14.6667 14.6667Z" fill="#111111"/>
    <path d="M18.3333 18.3333L14.6667 14.6667" strokeWidth="1.83333" strokeLinecap="round" stroke="#111111"/>
    </g>
    </g>
    </svg>
  );
};

export default SearchIcon;
