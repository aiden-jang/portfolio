import './portfolio-format.css';

export function PortfolioFormat({
  agent,
  onChange,
}: {
  agent: boolean;
  onChange?: (agent: boolean) => void;
}) {
  const link = (label: string, value: boolean) => (
    <a
      href={value ? '#agent' : '#human'}
      aria-current={agent === value ? 'page' : undefined}
      onClick={(event) => {
        if (!onChange || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
        event.preventDefault();
        if (agent !== value) onChange(value);
      }}
    >
      {label}
    </a>
  );
  return (
    <div className="portfolio-format" role="group" aria-label="Portfolio format">
      {link('Human', false)}
      {link('Agent', true)}
    </div>
  );
}
