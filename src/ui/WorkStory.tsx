import { Bean } from './showcase/Bean';
import { FlowWalkthrough } from './showcase/FlowWalkthrough';
import { StoryScreenshot } from './StoryScreenshot';
import { workId } from '../data/workItems';
import type { WorkDetail } from '../types';
import { PREVIEWS } from '../data/projectPreviews';
import { CAREER_STORIES, PROJECT_STORIES } from '../data/projectStories';
import './work-story.css';
import { usePreviewSelection } from './usePreviewSelection';
import { EngineeringStory } from './EngineeringStory';

export function WorkStory({ item }: { item: WorkDetail }) {
  const id = workId(item);
  const projectStory = PROJECT_STORIES[item.mark ?? item.shortName ?? ''];
  const story = projectStory ?? CAREER_STORIES[id];
  const decision = story?.decision ?? item.principle;
  const preview = PREVIEWS[item.mark ?? ''];
  const [selected] = usePreviewSelection(item.shortName ?? '', preview?.states?.length ?? 1);
  const view = preview?.states?.[selected] ?? preview;
  const showOverviewImage =
    preview &&
    !['auth', 'iguess', 'wherever', 'owewell'].includes(item.mark ?? '') &&
    (item.mark !== 'bloomnote' || view?.image !== preview.image);
  const featured = item.mark === 'meanwhile' || item.mark === 'iodine';
  const Heading = featured ? 'h2' : 'h4';
  const overview = (
    <div className="work-story-overview">
      <div>
        <section>
          <Heading>{item.contribution ? 'Open-source contribution' : 'The brief'}</Heading>
          <p>{item.contribution ? projectStory?.built : (story?.problem ?? item.summary)}</p>
        </section>
        {decision && (
          <section>
            <Heading>The key decision</Heading>
            <p>{decision}</p>
          </section>
        )}
        {story && (
          <section>
            <Heading>The result</Heading>
            <p>{story.result}</p>
          </section>
        )}
      </div>
      {showOverviewImage && view && (
        <StoryScreenshot
          image={view.image}
          name={item.shortName ?? item.title}
          caption={view.caption}
          actions={item.mark === 'mrrp' ? <Bean /> : undefined}
        />
      )}
    </div>
  );
  return (
    <div className="work-story">
      {featured ? (
        <details className="featured-story-context">
          <summary>
            {item.contribution
              ? 'Command approvals and editor'
              : 'The app and the design decisions'}
          </summary>
          {overview}
        </details>
      ) : (
        id !== 'publisher-account-migrations' && overview
      )}
      {item.shortName === 'iguess' && <FlowWalkthrough />}
      {projectStory?.engineering && <EngineeringStory story={projectStory.engineering} id={id} />}
      {item.body.length > 1 && (
        <details>
          <summary>Engineering details</summary>
          <div>
            {(story ? item.body : item.body.slice(1)).map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </details>
      )}
    </div>
  );
}
