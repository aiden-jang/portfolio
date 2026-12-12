import './publisher-rewrite-opening.css';

export function PublisherRewriteOpening() {
  return (
    <>
      <p className="rewrite-intro">
        Another engineer and I rebuilt publisher onboarding in six months.
      </p>
      <section
        className="rewrite-flow"
        aria-label="Publisher onboarding before and after the rewrite"
      >
        <div className="rewrite-old">
          <p className="rewrite-label">Original backend</p>
          <p className="rewrite-tech">PHP monolith</p>
        </div>
        <svg className="rewrite-arrow" viewBox="0 0 40 18" aria-hidden="true">
          <path d="M1 9h37m-6-6 6 6-6 6" />
        </svg>
        <div>
          <p className="rewrite-label">Replacement</p>
          <p className="rewrite-tech">Django REST + React</p>
        </div>
        <div className="rewrite-work">
          <p className="rewrite-label">What I owned</p>
          <dl>
            <dt>Database</dt>
            <dd>PostgreSQL models</dd>
            <dt>API</dt>
            <dd>Django serializers</dd>
            <dt>Interface</dt>
            <dd>React components and TypeScript hooks</dd>
          </dl>
        </div>
      </section>
      <p className="rewrite-scale">
        <span>Platform scale</span>{' '}
        <span>
          <strong>30,000+</strong> active publisher newsletters
        </span>
      </p>
    </>
  );
}
