import React from "react";

/* Shop SVG. Pass `title` for a labelled image; otherwise it is decorative. */
type Props = React.SVGProps<SVGSVGElement> & { title?: string };

const NewsIcon = ({ title, ...props }: Props) => {
  const a11y = title ? { role: "img", "aria-label": title } : { "aria-hidden": true as const };
  return (
    <svg {...a11y} preserveAspectRatio="none" overflow="visible" style={{ display: "block" }} width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <g>
    <path d="M14.1667 7.5H16.6667V14.1667C16.6667 14.6087 16.4911 15.0326 16.1785 15.3452C15.866 15.6577 15.442 15.8333 15 15.8333M6.66667 7.5H10.8333M6.66667 10.8333H10.8333M6.66667 13.3333H9.16667M3.33333 4.16667H14.1667V15.8333H5C4.55797 15.8333 4.13405 15.6577 3.82149 15.3452C3.50893 15.0326 3.33333 14.6087 3.33333 14.1667V4.16667Z" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" stroke="#111111"/>
    </g>
    </svg>
  );
};

export default NewsIcon;
