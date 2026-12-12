import './career-evidence.css';
import { CreativeMapping } from './CreativeMapping';
import { PlaywrightSequence } from './PlaywrightSequence';
import { SponsorshipModel } from './SponsorshipModel';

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
