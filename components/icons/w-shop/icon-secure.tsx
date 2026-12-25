import React from "react";

/* Shop SVG. Pass `title` for a labelled image; otherwise it is decorative. */
type Props = React.SVGProps<SVGSVGElement> & { title?: string };

const SecureIcon = ({ title, ...props }: Props) => {
  const a11y = title ? { role: "img", "aria-label": title } : { "aria-hidden": true as const };
  return (
    <svg {...a11y} preserveAspectRatio="none" overflow="visible" style={{ display: "block" }} width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <g>
    <path d="M6.5 10.5H17.5C18.6046 10.5 19.5 11.3954 19.5 12.5V18.5C19.5 19.6046 18.6046 20.5 17.5 20.5H6.5C5.39543 20.5 4.5 19.6046 4.5 18.5V12.5C4.5 11.3954 5.39543 10.5 6.5 10.5Z" strokeWidth="1.8" stroke="#595959"/>
    <path d="M8 10.5V7.5C8 6.43913 8.42143 5.42172 9.17157 4.67157C9.92172 3.92143 10.9391 3.5 12 3.5C13.0609 3.5 14.0783 3.92143 14.8284 4.67157C15.5786 5.42172 16 6.43913 16 7.5V10.5" strokeWidth="1.8" strokeLinecap="round" stroke="#595959"/>
    <path d="M12 16.9C12.7732 16.9 13.4 16.2732 13.4 15.5C13.4 14.7268 12.7732 14.1 12 14.1C11.2268 14.1 10.6 14.7268 10.6 15.5C10.6 16.2732 11.2268 16.9 12 16.9Z" fill="#595959"/>
    </g>
    </svg>
  );
};

export default SecureIcon;
