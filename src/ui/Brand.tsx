export function Monogram() {
  return (
    <svg aria-hidden="true" className="aj-mark" viewBox="0 0 64 36" fill="currentColor">
      <path d="M0 34 20 2h9l6 32h-8l-1.2-7H13l-4.2 7zm17-14h8L23.2 9zm18 5c7 5 13 1 14-5l2-11h-13l1-7h22l-4 20c-2 10-9 15-21 12z" />
    </svg>
  );
}

export function Brand({ onHome }: { onHome: () => void }) {
  return (
    <button
      type="button"
      onClick={onHome}
      aria-label="AJ — Aiden Jang, back to the top"
      className="garage-brand inline-flex min-h-[44px] min-w-[44px] items-center cursor-pointer"
    >
      <Monogram />
    </button>
  );
}
