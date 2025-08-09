import type { SVGProps } from "react";

export function Logo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 160 26"
      width="160"
      height="26"
      {...props}
    >
      <text
        x="0"
        y="21"
        fontFamily="'Space Grotesk', sans-serif"
        fontSize="24"
        fontWeight="bold"
        fill="currentColor"
      >
        Automati
        <tspan fill="#00C2FF">ias</tspan>
      </text>
    </svg>
  );
}
