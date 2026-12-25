import React from "react";

/* Shop SVG. Pass `title` for a labelled image; otherwise it is decorative. */
type Props = React.SVGProps<SVGSVGElement> & { title?: string };

const SupportIcon = ({ title, ...props }: Props) => {
  const a11y = title ? { role: "img", "aria-label": title } : { "aria-hidden": true as const };
  return (
    <svg {...a11y} preserveAspectRatio="none" overflow="visible" style={{ display: "block" }} width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <g>
    <path d="M4 14V12C4 9.87827 4.84285 7.84344 6.34315 6.34315C7.84344 4.84285 9.87827 4 12 4C14.1217 4 16.1566 4.84285 17.6569 6.34315C19.1571 7.84344 20 9.87827 20 12V14" strokeWidth="1.8" strokeLinecap="round" stroke="#595959"/>
    <path d="M4.5 13H5.5C6.32843 13 7 13.6716 7 14.5V17.5C7 18.3284 6.32843 19 5.5 19H4.5C3.67157 19 3 18.3284 3 17.5V14.5C3 13.6716 3.67157 13 4.5 13Z" strokeWidth="1.8" stroke="#595959"/>
    <path d="M18.5 13H19.5C20.3284 13 21 13.6716 21 14.5V17.5C21 18.3284 20.3284 19 19.5 19H18.5C17.6716 19 17 18.3284 17 17.5V14.5C17 13.6716 17.6716 13 18.5 13Z" strokeWidth="1.8" stroke="#595959"/>
    <path d="M19 19C19 20.5 17.5 21.5 15 21.5H13" strokeWidth="1.8" strokeLinecap="round" stroke="#595959"/>
    </g>
    </svg>
  );
};

export default SupportIcon;
