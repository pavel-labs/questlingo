const ICONS = {
  play: <path d="M7 5v14l11-7z" fill="currentColor" />,
  soundOn: <path d="M4 9h3.5L12 5.5v13L7.5 15H4zM15.5 9.5a3.5 3.5 0 0 1 0 5M18 7a7 7 0 0 1 0 10" />,
  soundOff: <path d="M4 9h3.5L12 5.5v13L7.5 15H4zM16 9.5l5 5M21 9.5l-5 5" />,
  settings: (
    <path d="M4 7h8M18 7h2M4 17h2M12 17h8M12 7a3 3 0 1 0 6 0a3 3 0 1 0-6 0M6 17a3 3 0 1 0 6 0a3 3 0 1 0-6 0" />
  ),
  done: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  close: <path d="M6.5 6.5l11 11M17.5 6.5l-11 11" />,
};

export type IconName = keyof typeof ICONS;

// Decoration only, the button around it has the text
export function Icon({ name }: { name: IconName }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ICONS[name]}
    </svg>
  );
}
