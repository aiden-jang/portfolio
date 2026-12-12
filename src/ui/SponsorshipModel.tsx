import './sponsorship-model.css';

export function SponsorshipModel() {
  return (
    <figure className="sponsorship-model">
      <figcaption>
        <strong>One newsletter, two line items.</strong>
        <span>Illustrative many-to-many model</span>
      </figcaption>
      <div
        className="sponsorship-map"
        role="img"
        aria-label="Line item A reaches newsletters one and two. Line item B also reaches newsletter two."
      >
        <ul className="sponsorship-nodes sponsorship-source" aria-hidden="true">
          <li>Line item A</li>
          <li>Line item B</li>
        </ul>
        <svg
          className="sponsorship-edges"
          viewBox="0 0 200 120"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d="M0 30 H200" stroke="#a19a87" />
          <path d="M0 90 H200" stroke="#d4a76f" />
          <path d="M0 30 H17 C75 30 102 90 174 90 H200" stroke="#d4a76f" />
        </svg>
        <ul className="sponsorship-nodes sponsorship-target" aria-hidden="true">
          <li>Newsletter one</li>
          <li>Newsletter two</li>
        </ul>
      </div>
    </figure>
  );
}
