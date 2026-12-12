import { useState, type KeyboardEvent } from 'react';
import { SponsorshipModel } from './SponsorshipModel';
import './career-evidence.css';

const stages = ['Plan', 'Generate', 'Repair'] as const;
type Stage = (typeof stages)[number];

const descriptions = {
  Plan: 'Check that a publisher can save changes.',
  Generate: 'Click Save and check for confirmation.',
  Repair: 'The button changed. The test still checks for confirmation.',
};

function PlaywrightSequence() {
  const [stage, setStage] = useState<Stage>('Repair');

  function moveStage(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const next = {
      ArrowLeft: (index + stages.length - 1) % stages.length,
      ArrowRight: (index + 1) % stages.length,
      Home: 0,
      End: stages.length - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    event.stopPropagation();
    setStage(stages[next]);
    event.currentTarget.parentElement
      ?.querySelectorAll('button')
      [next]?.focus({ preventScroll: true });
  }

  return (
    <figure className="career-example test-example">
      <figcaption>
        <span>Example test</span>
        <h4 aria-live="polite">{descriptions[stage]}</h4>
        <div role="group" aria-label="Choose a test stage" className="test-stages">
          {stages.map((label, index) => (
            <button
              type="button"
              key={label}
              aria-pressed={stage === label}
              onClick={() => setStage(label)}
              onKeyDown={(event) => moveStage(event, index)}
            >
              {label}
            </button>
          ))}
        </div>
      </figcaption>
      {stage === 'Plan' ? (
        <ol className="test-plan" role="list">
          <li>Edit a publisher setting.</li>
          <li>Click Save.</li>
          <li>Check that “Saved” appears.</li>
        </ol>
      ) : (
        <code className="test-code">
          <span>const saved = page.getByText('Saved')</span>
          <span>{"await page.getByRole('button', {"}</span>
          {stage === 'Repair' ? (
            <>
              <del>name: 'Save',</del>
              <ins>name: 'Save changes',</ins>
            </>
          ) : (
            <span className="test-option">name: 'Save',</span>
          )}
          <span className="test-option">exact: true</span>
          <span>{'}).click()'}</span>
          <span className="test-assertion">await expect(saved).toBeVisible()</span>
        </code>
      )}
    </figure>
  );
}

function CreativeMapping() {
  return (
    <figure className="career-example mapping-example">
      <figcaption>
        <span>Example placement rule</span>
        <h4>Show this creative in the top banner.</h4>
      </figcaption>
      <div
        className="rule-art"
        role="img"
        aria-label="A sunset creative appears in the newsletter’s top banner."
      >
        <span className="banner-art" />
        <span className="rule-path" />
        <div className="sample-mail">
          <span className="banner-art" />
          <span className="mail-title" />
          <span className="mail-text" />
        </div>
      </div>
      <ol className="rule-trace" role="list" aria-label="Placement rule delivery">
        <li>
          <span>
            Angular<span> editor</span>
          </span>
          <i aria-hidden="true" />
        </li>
        <li>
          <span>
            REST<span> API</span>
          </span>
          <i aria-hidden="true" />
        </li>
        <li>
          MySQL
          <i aria-hidden="true" />
        </li>
        <li>
          XML<span> delivery</span>
        </li>
      </ol>
    </figure>
  );
}

function NativeAdTargeting() {
  return (
    <figure className="career-example targeting-example">
      <figcaption>
        <span>Example targeting rule</span>
        <h4>Only show this native ad in New York.</h4>
      </figcaption>
      <table aria-label="Ad eligibility by reader location">
        <thead>
          <tr>
            <th scope="col">Reader location</th>
            <th scope="col">Ad eligibility</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">New York</th>
            <td>
              <span className="ad-eligible">
                <svg aria-hidden="true" viewBox="0 0 16 16">
                  <path d="m2 8 4 4 8-8" />
                </svg>
                Eligible
              </span>
            </td>
          </tr>
          <tr>
            <th scope="row">New Jersey</th>
            <td>
              <span>
                <svg aria-hidden="true" viewBox="0 0 16 16">
                  <path d="M2 8h12" />
                </svg>
                Excluded
              </span>
            </td>
          </tr>
        </tbody>
      </table>
    </figure>
  );
}

export function CareerEvidence({ id }: { id: string }) {
  if (id === 'agentic-ai-playwright-framework') return <PlaywrightSequence />;
  if (id === 'creative-mapping-v2') return <CreativeMapping />;
  if (id === 'google-ad-manager-native-integration') return <NativeAdTargeting />;
  if (id === 'sponsorships-audience-extension-blackout-periods') return <SponsorshipModel />;
  return null;
}
