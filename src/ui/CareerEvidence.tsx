import './career-evidence.css';
import { CreativeMapping } from './CreativeMapping';
import { NativeAdTargeting } from './NativeAdTargeting';
import { PlaywrightSequence } from './PlaywrightSequence';
import { SponsorshipModel } from './SponsorshipModel';

export function CareerEvidence({ id }: { id: string }) {
  if (id === 'agentic-ai-playwright-framework') return <PlaywrightSequence />;
  if (id === 'creative-mapping-v2') return <CreativeMapping />;
  if (id === 'google-ad-manager-native-integration') return <NativeAdTargeting />;
  if (id === 'sponsorships-audience-extension-blackout-periods') return <SponsorshipModel />;
  return null;
}
