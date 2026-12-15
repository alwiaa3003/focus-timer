const PATHS = {
  play: <path d="M8 5.5v13l10.5-6.5z" fill="currentColor" />,
  pause: <path d="M8.5 6v12M15.5 6v12" strokeWidth={3.5} />,
  reset: <path d="M5 12a7 7 0 1 0 2.5-5.4M5 4.5v4h4" />,
  skip: <path d="M6 6.5v11l8.5-5.5zM18 6.5v11" />,
  settings: (
    <path d="M4 8h8M18 8h2M4 16h2M12 16h8M15 5.5a2.5 2.5 0 1 1 0 5a2.5 2.5 0 1 1 0-5M9 13.5a2.5 2.5 0 1 1 0 5a2.5 2.5 0 1 1 0-5" />
  ),
  minimize: <path d="M6 12h12" />,
  close: <path d="M7 7l10 10M17 7L7 17" />,
  back: <path d="M14.5 6l-6 6 6 6" />,
  forward: <path d="M9.5 6l6 6-6 6" />,
  calendar: <path d="M6.5 6h11a2 2 0 0 1 2 2v9.5a2 2 0 0 1-2 2h-11a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2zM4.5 10.5h15M8.5 4v3.5M15.5 4v3.5" />,
};

export function Icon({ name }: { name: keyof typeof PATHS }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
      {PATHS[name]}
    </svg>
  );
}
