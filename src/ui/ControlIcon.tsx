const paths = {
  menu: 'M2 8h20M2 16h20',
  garage: 'M2 21V7l10-4 10 4v14M6 21V10h12v11M6 14h12M6 18h12',
  arrow: 'M4 12h15m-5-5 5 5-5 5',
  keyboard: 'M2 5.5h20v13H2zM6 10h.3m3.5 0h.3m3.5 0h.3m3.5 0h.3M6 14h.3m3.5 0h4.4m3.5 0h.3',
  chevron: 'm9 6 6 6-6 6',
  check: 'm5 12 4 4L19 6',
  copy: 'M9 9h11v11H9zM5 15H4V4h11v1',
  link: 'M10.6 13.4a4.2 4.2 0 0 0 6 0l2.9-2.9a4.2 4.2 0 1 0-6-6l-1.6 1.6M13.4 10.6a4.2 4.2 0 0 0-6 0l-2.9 2.9a4.2 4.2 0 0 0 6 6l1.6-1.6',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0m-2 5 6 6',
  zoom: 'm16 16 5 5M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0M7 10h6m-3-3v6',
  zoomOut: 'm16 16 5 5M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0M7 10h6',
  frame: 'M8 4H4v4m12-4h4v4M4 16v4h4m12-4v4h-4M15.2 12a3.2 3.2 0 1 1-6.4 0 3.2 3.2 0 0 1 6.4 0',
  fit: 'M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5',
  close: 'm6 6 12 12M18 6 6 18',
  share: 'M12 16V3m-4 4 4-4 4 4M6 11H4v10h16V11h-2',
  reset: 'M4 10a8 8 0 1 1 1 8M4 4v6h6',
  play: 'm9 6 10 6-10 6z',
  wing: 'M4 9h16M5 15h14M6 9l2 6m10-6-2 6',
  camera:
    'M3.5 8.2h4l1.6-2.7h5.8l1.6 2.7h4v10.3h-17zM15.1 13a3.1 3.1 0 1 1-6.2 0 3.1 3.1 0 0 1 6.2 0',
  car: 'm3 13 1.2-2.2 2.7-.5 2-3h5.7l3.2 3.1 2.8.6.5 2.4v2.1h-2M3 13v2.5h2.3m3.9 0h5.5M9.1 15a1.9 1.9 0 1 1-3.8 0 1.9 1.9 0 0 1 3.8 0m9.6 0a1.9 1.9 0 1 1-3.8 0 1.9 1.9 0 0 1 3.8 0',
  more: 'M4 12a1 1 0 1 0 2 0 1 1 0 0 0-2 0m7 0a1 1 0 1 0 2 0 1 1 0 0 0-2 0m7 0a1 1 0 1 0 2 0 1 1 0 0 0-2 0',
  headlights: 'M13 7a5 5 0 0 0 0 10V7Zm4 1h4m-4 4h4m-4 4h4',
  lampsOn: 'M12 5.5c12 0 12 13 0 13a17 17 0 0 1 0-13ZM2 8h5.5M1.5 12H7m-5 4h5.5',
  lampsOff:
    'M12 5.5c9.4 0 11.5 8 5.7 11.6M14 18.4l-2 .1a17 17 0 0 1-1.2-8.7M2 8h3M1.5 12H7m-5 4h5.5M3.5 3.5l17 17',
};

export function ControlIcon({ name, className }: { name: keyof typeof paths; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      className={className}
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}
