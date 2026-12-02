import type { ReactNode, SVGProps } from "react";
import type { Face } from "../lib/mood";

function Svg({
  children,
  ...p
}: SVGProps<SVGSVGElement> & { children: ReactNode }): React.JSX.Element {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...p}
    >
      {children}
    </svg>
  );
}

type P = SVGProps<SVGSVGElement>;

export const ForkKnifeIcon = (p: P): React.JSX.Element => (
  <Svg {...p}>
    <path d="M5 3v6a3 3 0 0 0 6 0V3M8 3v18" />
    <path d="M18 21V3c-2.4 1.2-3.8 4.3-3.8 8H18" />
  </Svg>
);

export const BoltIcon = (p: P): React.JSX.Element => (
  <Svg {...p}>
    <path d="M13 2 4.5 13.5H11L10 22l9-12h-6.5z" />
  </Svg>
);

export const BurgerIcon = (p: P): React.JSX.Element => (
  <Svg {...p}>
    <path d="M4 11a8 7 0 0 1 16 0z" />
    <path d="M3.5 14c1.5 1.5 3-1.5 4.5 0s3 1.5 4.5 0 3-1.5 4.5 0 2 .5 3 0" />
    <rect x="4" y="16" width="16" height="2.2" rx="1" />
    <path d="M4 19.6h16v.4a1.8 1.8 0 0 1-1.8 1.8H5.8A1.8 1.8 0 0 1 4 20z" />
  </Svg>
);

export const SnackIcon = (p: P): React.JSX.Element => (
  <Svg {...p}>
    <path d="M20.6 13.4A8.8 8.8 0 1 1 10.6 3.4a3.2 3.2 0 0 0 4.4 4.2 3 3 0 0 0 5.6 5.8z" />
    <circle cx="9" cy="10" r=".9" fill="currentColor" />
    <circle cx="13.5" cy="14.5" r=".9" fill="currentColor" />
    <circle cx="8.5" cy="15.5" r=".9" fill="currentColor" />
    <circle cx="16" cy="11" r=".9" fill="currentColor" />
  </Svg>
);

export const CoffeeIcon = (p: P): React.JSX.Element => (
  <Svg {...p}>
    <path d="M4.5 9h11v5.5a4.5 4.5 0 0 1-4.5 4.5H9a4.5 4.5 0 0 1-4.5-4.5z" />
    <path d="M15.5 10.5H17a2.5 2.5 0 0 1 0 5h-1.5" />
    <path d="M8 3.5c-1 1 1 2 0 3.5M12 3.5c-1 1 1 2 0 3.5" />
    <path d="M3 21.5h14" />
  </Svg>
);

export const ShoeIcon = (p: P): React.JSX.Element => (
  <Svg {...p}>
    <path d="M2.5 16.5v-5.2c0-.4.3-.8.7-.9L6 9.5l1.8-3.6 2 1.2 1.3-1.4 2.6 3c.7.8 1.7 1.3 2.7 1.5l3 .6c1.1.2 1.9 1.1 1.9 2.2v3.1z" />
    <path d="M2.5 16.5v2.2c0 .6.4 1 1 1h17a1 1 0 0 0 1-1v-2.2" />
    <path d="M9.6 8.6l1.2 1.4M12 10.4l1.2 1.4" />
  </Svg>
);

export const ToothbrushIcon = (p: P): React.JSX.Element => (
  <Svg {...p}>
    <path d="M3 21 18 7" />
    <path d="M12 12l2.5 2.5M14.5 9.5 17 12M17 7l2.5 2.5" />
  </Svg>
);

export const RunnerIcon = (p: P): React.JSX.Element => (
  <Svg {...p}>
    <circle cx="14.5" cy="4.5" r="1.8" />
    <path d="M7 21l3.5-5.5 3 1.5 1 4.5" />
    <path d="M10.5 15.5l1-5 3 1 2.5 3" />
    <path d="M11.5 10.5L8 9l-2 3M12.2 11l1.7-4.7" />
  </Svg>
);

export const ShowerIcon = (p: P): React.JSX.Element => (
  <Svg {...p}>
    <path d="M4 21V8a4 4 0 0 1 4-4h2" />
    <path d="M7 10a6 6 0 0 1 12 0z" />
    <path d="M9 13.5v1.5M12.5 13.5V15M16 13.5V15M10.5 18v1.5M14 18v1.5M17.5 18v1.5" />
  </Svg>
);

export const ShirtIcon = (p: P): React.JSX.Element => (
  <Svg {...p}>
    <path d="M8.5 3.5 3 6l2 4.5 2.5-1V20.5h9V9.5l2.5 1L21 6l-5.5-2.5a3.7 3.7 0 0 1-7 0z" />
  </Svg>
);

export const ChevronIcon = ({
  dir = "right",
  ...p
}: P & { dir?: "left" | "right" }): React.JSX.Element => (
  <Svg {...p}>
    <path d={dir === "right" ? "M9 5l7 7-7 7" : "M15 5l-7 7 7 7"} />
  </Svg>
);

export const CloseIcon = (p: P): React.JSX.Element => (
  <Svg {...p}>
    <path d="M6 6l12 12M18 6L6 18" />
  </Svg>
);

export function FaceIcon({
  face,
  ...p
}: P & { face: Face }): React.JSX.Element {
  return (
    <Svg {...p}>
      <circle cx="12" cy="12" r="9" />
      {face === "angry" && (
        <>
          <path d="M7.2 8.4l3.2 1.6M16.8 8.4L13.6 10" />
          <path d="M8.5 16.2c1.2-1.6 5.8-1.6 7 0" />
        </>
      )}
      {face === "sad" && (
        <>
          <circle cx="9" cy="10" r=".8" fill="currentColor" />
          <circle cx="15" cy="10" r=".8" fill="currentColor" />
          <path d="M8.5 16c1.2-1.6 5.8-1.6 7 0" />
        </>
      )}
      {face === "neutral" && (
        <>
          <circle cx="9" cy="10" r=".8" fill="currentColor" />
          <circle cx="15" cy="10" r=".8" fill="currentColor" />
          <path d="M8.5 15.2h7" />
        </>
      )}
      {face === "happy" && (
        <>
          <circle cx="9" cy="10" r=".8" fill="currentColor" />
          <circle cx="15" cy="10" r=".8" fill="currentColor" />
          <path d="M8.3 14c1.2 2.2 6.2 2.2 7.4 0" />
        </>
      )}
      {face === "elated" && (
        <>
          <path d="M7.6 10.4c.4-1 1.6-1 2 0M14.4 10.4c.4-1 1.6-1 2 0" />
          <path
            d="M7.8 13.4h8.4c0 3-1.8 4.6-4.2 4.6s-4.2-1.6-4.2-4.6z"
            fill="currentColor"
            fillOpacity=".25"
          />
        </>
      )}
    </Svg>
  );
}
