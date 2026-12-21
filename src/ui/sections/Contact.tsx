import { copyText } from '../../browserSharing';
import { contactEmail as EMAIL, resumeHref, SOCIAL_LINKS } from '../../data/contact';
import { useShareFeedback } from '../useShareFeedback';
import { Section } from './shared';
import { Credits } from './Credits';

export function ContactSection() {
  return (
    <Section id="sec-contact" side="center">
      <div className="contact-pin">
        <div className="panel pointer-events-auto max-w-[420px]">
          <div className="contact-copy-block">
            <h2 className="closing-title">Get in touch</h2>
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
            {EMAIL}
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
          {copied ? 'Copied' : 'Copy email'}
        </button>
        <a className="contact-index" href="/work/">
          Work index <span aria-hidden="true">→</span>
        </a>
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
