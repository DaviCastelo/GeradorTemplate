import type { SVGProps } from "react";

export function GvaLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 100 20"
      width="100"
      height="20"
      {...props}
    >
      <rect width="100" height="20" fill="#1E293B" rx="4" />
      <text
        x="50"
        y="10"
        fontFamily="Poppins, sans-serif"
        fontSize="12"
        fill="#94A3B8"
        textAnchor="middle"
        dominantBaseline="central"
        fontWeight="600"
        letterSpacing="0.1em"
      >
        GVA
      </text>
    </svg>
  );
}
