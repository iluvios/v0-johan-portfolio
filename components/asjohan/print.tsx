// Two print marks recur throughout the portfolio. Purely decorative.
export function Asterisk({ size = 28 }: { size?: number }) {
  return (
    <svg className="asj-star" width={size} height={size} viewBox="0 0 56 56" fill="currentColor" aria-hidden="true">
      <path d="m23.6 1.4 7.7-.8-.4 20.2L45.4 6.4l4.8 5.5-15.6 12.7 20.2-1.3.5 7.3-20.8-.2 15.2 14.1-5.8 5-13.5-14.9 1 19.8-7.9.9.7-20.6L9.7 49.6 5 44.2l14.9-13-19 1.1-.5-7.1 20-.6L5.9 11.3l5.4-5.1 13 14.5Z" />
    </svg>
  );
}

export function PencilLine({ width, height, fill = "currentColor" }: { width?: number; height?: number; fill?: string } = {}) {
  return (
    <svg className="asj-underline" width={width} height={height} viewBox="0 0 332 23" preserveAspectRatio="none" fill={fill} aria-hidden="true">
      <path d="M2 15.3C63 4.6 139-1.8 234 2.1c37 1.6 72 4.4 96 9.7l-5 1c-39-4.2-60-6.4-97-6.4C140 4.2 68 9.3 6 19Z"/>
      <path d="M33 17.8C91 10 171 5.3 248 9c28 1 46 3 59 5-33-1.9-88-4-129-2.8-68 2.2-115 6-146 10.2Z"/>
    </svg>
  );
}
