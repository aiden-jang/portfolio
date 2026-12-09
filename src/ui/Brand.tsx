export function Brand({ onHome }: { onHome: () => void }) {
  return (
    <button
      type="button"
      onClick={onHome}
      aria-label="AJ — Aiden Jang, back to the top"
      className="garage-brand inline-flex min-h-[44px] min-w-[44px] items-center cursor-pointer"
    >
      AJ
    </button>
  );
}
