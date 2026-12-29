import { WORK_INDEX_PROJECTS } from '../data/workIndexProjects';
import { contactEmail, resumeHref, SOCIAL_LINKS } from '../data/contact';
import { ROLES } from '../data/experience';
import credits from '../data/carCredits.json';

function link(label: string, href: string) {
  const a = document.createElement('a');
  a.textContent = label;
  a.href = href;
  a.target = '_blank';
  a.rel = 'noopener';
  return a;
}
const email = document.querySelector<HTMLAnchorElement>('.email')!;
email.textContent = contactEmail;
email.href = 'mailto:' + contactEmail;
for (const { label, url } of SOCIAL_LINKS) {
  const social = link(label, url);
  const icon = document.createElement('i');
  icon.dataset.arrow = 'out';
  icon.setAttribute('aria-hidden', 'true');
  social.append(icon);
  document.querySelector('.social')!.append(social);
}
for (const a of document.querySelectorAll<HTMLAnchorElement>('[data-resume]')) a.href = resumeHref;

function cell(text: string, className: string) {
  const span = document.createElement('span');
  span.className = className;
  span.textContent = text;
  return span;
}

const rows = document.querySelector('.rows')!;
for (const { company, roles, progression } of ROLES) {
  const current = roles[0];
  const first = roles[roles.length - 1];
  const period = first.period.split('–')[0] + '–' + current.period.split('–')[1];
  const row = document.createElement(roles.length > 1 ? 'summary' : 'div');
  row.className = 'role';
  row.append(
    cell(company, 'company'),
    cell(progression ?? current.title, 'position'),
    cell(period.replace('present', 'Now'), 'years'),
  );
  if (roles.length === 1) {
    rows.append(row);
    continue;
  }
  const details = document.createElement('details');
  details.append(row);
  for (const { title, period } of roles) {
    const entry = document.createElement('div');
    entry.className = 'roleYear';
    entry.append(cell(title, 'position'), cell(period, 'years'));
    details.append(entry);
  }
  rows.append(details);
}

document.querySelector('.indexLink sup')!.textContent = String(WORK_INDEX_PROJECTS.length).padStart(
  2,
  '0',
);
export const cars = [
  { id: 0, name: 'Ferrari F40', model: 'ferrari-f120-f40.glb' },
  { id: 18, name: 'Porsche 911 GT3 RS', model: 'porsche-992-gt3-rs.glb' },
  { id: 1, name: 'Mercedes 300 SL', model: 'mercedes-benz-w198-300-sl.glb' },
] as const;
const licenses = document.querySelector('.licenses')!;
for (const car of cars) {
  const credit = credits[car.model];
  const line = document.createElement('p');
  function source(item: { author: string; url: string; license: string; licenseUrl: string }) {
    return [link(item.author, item.url), ' · ', link(item.license, item.licenseUrl)];
  }
  line.append(car.name + ' · ', ...source(credit));
  if ('upstream' in credit)
    line.append(document.createElement('br'), 'Original by ', ...source(credit.upstream));
  licenses.append(line);
}
