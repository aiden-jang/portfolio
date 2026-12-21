import { copyText } from '../../browserSharing';
import { contactEmail as EMAIL, resumeHref } from '../../data/contact';
import { useShareFeedback } from '../useShareFeedback';
import { Section } from './shared';
import { Credits } from './Credits';

const SOCIAL_LINKS = [
  { label: 'GitHub', url: 'https://github.com/aiden-jang' },
  { label: 'LinkedIn', url: 'https://linkedin.com/in/aidenjang' },
];

export function ContactSection() {
  return (
    <Section id="sec-contact" side="center">
      <div className="contact-pin">
        <div className="panel pointer-events-auto max-w-[420px]">
          <div className="contact-copy-block">
            <h2 className="closing-title">
              Let’s <em>talk.</em>
            </h2>
            <EmailActions />
          </div>
        </div>
        <footer className="contact-footer">
          <SocialLinks />
          <a href={resumeHref} target="_blank" rel="noopener" aria-describedby="external-link-hint">
            Résumé <span aria-hidden="true">↗</span>
          </a>
          <Credits />
          <nav className="contact-policy-links" aria-label="Legal">
            <a href="https://accounts.aidenjang.com/privacy#legal-cookies-and-analytics">Privacy</a>
          </nav>
        </footer>
      </div>
    </Section>
  );
}

function EmailActions() {
  const { result: copyState, run } = useShareFeedback(EMAIL);
  const copied = copyState === 'copied';
  const failed = copyState === 'failed';
  const copyLabel = copied
    ? 'Email address copied'
    : failed
      ? 'Copy unavailable'
      : 'Copy email address';

  return (
    <div className="contact-email">
      <div className="contact-email-actions">
        <div className="address-title">
          <a href={`mailto:${EMAIL}`} className="contact-email-link">
            {EMAIL} <span aria-hidden="true">↗</span>
          </a>
        </div>
        <button
          type="button"
          onClick={() => void run(() => copyText(EMAIL))}
          aria-label={copyLabel}
          aria-describedby="contact-copy-status"
          className="contact-copy"
          data-copied={copied || undefined}
        >
          <svg
            viewBox="0 0 24 24"
            width="18"
            height="18"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            {copied ? (
              <path d="m5 12 4 4L19 6" />
            ) : failed ? (
              <>
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v6m0 4h.01" />
              </>
            ) : (
              <>
                <rect x="8" y="8" width="12" height="12" rx="2" />
                <path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" />
              </>
            )}
          </svg>
        </button>
      </div>
      <p id="contact-copy-status" className="contact-copy-status" role="status">
        {failed
          ? 'You can select the address or open it in your email app.'
          : copied
            ? 'Email address copied.'
            : ''}
      </p>
    </div>
  );
}
function SocialLinks() {
  return (
    <nav className="contact-social-links" aria-label="Social profiles">
      {SOCIAL_LINKS.map(({ label, url }) => (
        <a
          key={url}
          href={url}
          target="_blank"
          aria-describedby="external-link-hint"
          rel="noopener"
        >
          {label} <span aria-hidden="true">↗</span>
        </a>
      ))}
    </nav>
  );
}
import '../contact.css';
