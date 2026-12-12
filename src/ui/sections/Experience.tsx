import { useRef } from 'react';
import { BatchingSpread } from './BatchingSpread';
import { experience } from '../../data/workBrowsing';
import './experience.css';
import './experience-fullscreen.css';
import { EngineeringStories } from './EngineeringStories';
import { Section } from './shared';

const ROLES = [
  {
    company: 'Zeta Global',
    roles: [{ title: 'Software Engineer', period: '2024–present' }],
  },
  {
    company: 'LiveIntent',
    roles: [
      { title: 'Software Engineer', period: '2023–2024' },
      { title: 'Associate Software Engineer', period: '2022–2023' },
    ],
  },
];

export function ExperienceSection() {
  const lane = useRef<HTMLDivElement>(null);
  return (
    <Section id="sec-experience" side="left" desktopVertical="top" mobileVertical="top">
      <div data-nosnippet className="experience-content pointer-events-auto">
        <header className="experience-opening">
          <h2>Experience</h2>
          <ExperienceRoles />
        </header>
        {experience.lead && (
          <div className="batch-lane batch-print-lane" id="batching-study" ref={lane}>
            <article
              className="experience-lead batch-print-sheet"
              data-study-pin
              aria-labelledby="experience-lead-title"
            >
              <BatchingSpread lane={lane} />
            </article>
          </div>
        )}
        <EngineeringStories />
      </div>
    </Section>
  );
}

export function ExperienceRoles() {
  return (
    <div className="experience-history">
      <ol role="list">
        {ROLES.map(({ company, roles }) => (
          <li key={company} className="experience-employer">
            <strong>{company}</strong>
            <ol className="experience-roles" role="list">
              {roles.map(({ title, period }) => (
                <li key={period}>
                  <span>{title}</span>
                  <span className="experience-period">{period}</span>
                </li>
              ))}
            </ol>
          </li>
        ))}
      </ol>
    </div>
  );
}
