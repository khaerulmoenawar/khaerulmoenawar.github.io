import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

export function ArrowUpRightIcon({ className = "h-3 w-3", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 12 12"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path d="M2.5 9.5L9.5 2.5" />
      <path d="M3.5 2.5H9.5V8.5" />
    </svg>
  );
}

export function ArrowDownIcon({ className = "h-3.5 w-3.5", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path d="M8 3V12.5" />
      <path d="M4 9L8 13L12 9" />
    </svg>
  );
}

export function ArrowUpIcon({ className = "h-3.5 w-3.5", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path d="M8 13V3.5" />
      <path d="M4 7L8 3L12 7" />
    </svg>
  );
}

export function ChevronDownIcon({ className = "h-3.5 w-3.5", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 12 8"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path d="M1.5 1.5L6 6.25L10.5 1.5" />
    </svg>
  );
}

export function CloseIcon({ className = "h-4 w-4", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="square"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path d="M3.5 3.5L12.5 12.5" />
      <path d="M12.5 3.5L3.5 12.5" />
    </svg>
  );
}

export function DownloadIcon({ className = "h-3.5 w-3.5", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path d="M8 2.5V10.5" />
      <path d="M4.75 7.5L8 10.75L11.25 7.5" />
      <path d="M2.5 13.5H13.5" />
    </svg>
  );
}

export function CopyIcon({ className = "h-3.5 w-3.5", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.4}
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <rect x="5.5" y="5.5" width="8" height="8" />
      <path d="M10.5 5.5V2.5H2.5V10.5H5.5" />
    </svg>
  );
}

export function CheckIcon({ className = "h-3.5 w-3.5", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path d="M3 8.5L6.5 12L13 4.5" />
    </svg>
  );
}

export function GridMenuIcon({ className = "h-5 w-5", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 18 18"
      fill="currentColor"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <circle cx="3" cy="3" r="1.7" />
      <circle cx="9" cy="3" r="1.7" />
      <circle cx="15" cy="3" r="1.7" />
      <circle cx="3" cy="9" r="1.7" />
      <circle cx="9" cy="9" r="1.7" />
      <circle cx="15" cy="9" r="1.7" />
      <circle cx="3" cy="15" r="1.7" />
      <circle cx="9" cy="15" r="1.7" />
      <circle cx="15" cy="15" r="1.7" />
    </svg>
  );
}
