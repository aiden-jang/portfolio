import { projectDestinations } from '../data/projectDestinations';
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
for (const { label, url } of SOCIAL_LINKS)
  document.querySelector('.social')!.append(link(label + ' ↗', url));
for (const a of document.querySelectorAll<HTMLAnchorElement>('[data-resume]')) a.href = resumeHref;

const rows = document.querySelector('.rows')!;
for (const { company, roles } of ROLES)
  for (const { title, period } of roles) {
    const row = document.createElement('div');
    for (const [tag, label] of [
      ['b', company],
      ['span', title],
      ['time', period.replace('–', ' – ').replace('present', 'Now')],
    ]) {
      const cell = document.createElement(tag);
      cell.textContent = label;
      row.append(cell);
    }
    rows.append(row);
  }
const archive = document.querySelector('#allProjects')!;
document.querySelector('.indexLink sup')!.textContent = String(projectDestinations.length).padStart(
  2,
  '0',
);
for (const [i, project] of projectDestinations.entries()) {
  const a = project.featured ? document.createElement('a') : link('', project.external);
  if (project.featured) {
    a.href = '#' + project.id;
    a.dataset.jump = project.id;
  }
  const number = document.createElement('small');
  number.textContent = String(i + 1).padStart(2, '0');
  const thumb = new Image();
  thumb.alt = '';
  thumb.dataset.src = '/projects/' + project.image;
  const title = document.createElement('strong');
  title.textContent = project.title;
  const subtitle = document.createElement('span');
  subtitle.textContent = project.description;
  const arrow = document.createElement('i');
  arrow.textContent = '↗';
  a.append(number, thumb, title, subtitle, arrow);
  archive.append(a);
}
export const cars = [
  { id: 0, name: 'Ferrari F40', model: 'ferrari-f120-f40.glb' },
  { id: 18, name: 'Porsche 911 GT3 RS', model: 'porsche-992-gt3-rs.glb' },
  { id: 20, name: 'Corvette C8.R', model: 'corvette-c8r-tf-sport.glb' },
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
