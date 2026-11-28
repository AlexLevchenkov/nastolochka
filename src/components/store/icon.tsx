const iconPaths = {
  search: "m21 21-5-5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0",
  heart: "M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z",
  bag: "M5 7h14l2 14H3L5 7ZM8 8V6a4 4 0 0 1 8 0v2",
  arrow: "M4 12h16m-6-6 6 6-6 6",
  plus: "M12 5v14M5 12h14",
  grid: "M3 3h7v7H3V3Zm11 0h7v7h-7V3ZM3 14h7v7H3v-7Zm11 0h7v7h-7v-7Z",
  home: "m3 10 9-7 9 7v11h-7v-7h-4v7H3V10Z",
  crown: "m3 6 5 5 4-8 4 8 5-5-2 14H5L3 6Zm2 11h14",
  users: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M16 4a4 4 0 0 1 0 8m6 9v-2a4 4 0 0 0-3-4M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0",
  sun: "M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0",
  clock: "M12 8v5l3 2M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0",
  truck: "M1 4h13v13H1V4Zm13 5h4l4 5v3h-8M8 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0m13 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0",
  sliders: "M4 4v6m0 4v6M12 4v10m0 4v2M20 4v2m0 4v10M1 10h6m2 8h6m2-12h6",
  dice: "m12 2 10 5v10l-10 5L2 17V7l10-5Zm0 10v10M2 7l10 5 10-5M7 5l10 5M6 14v1m12-1v1",
} as const;

export type IconName = keyof typeof iconPaths;

export function Icon({
  name,
  small = false,
  className = "",
}: {
  name: IconName;
  small?: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`${small ? "h-3.5 w-3.5" : "h-5 w-5"} shrink-0 ${className}`}
    >
      <path d={iconPaths[name]} />
    </svg>
  );
}
