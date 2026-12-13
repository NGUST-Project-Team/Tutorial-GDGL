const headings = Array.from(
  document.querySelectorAll<HTMLElement>('.prose h2[id], .prose h3[id]'),
);

const linksById = new Map<string, HTMLAnchorElement[]>();
for (const link of document.querySelectorAll<HTMLAnchorElement>('.toc a[href^="#"]')) {
  const id = decodeURIComponent(link.getAttribute('href')?.slice(1) ?? '');
  if (!id) continue;
  const list = linksById.get(id) ?? [];
  list.push(link);
  linksById.set(id, list);
}

let scheduled = false;

function updateActiveHeading(): void {
  scheduled = false;
  if (headings.length === 0) return;

  const offset = 140;
  let active = headings[0];

  for (const heading of headings) {
    if (heading.getBoundingClientRect().top <= offset) {
      active = heading;
    } else {
      break;
    }
  }

  const atBottom =
    window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
  if (atBottom) active = headings[headings.length - 1];

  for (const [id, links] of linksById) {
    for (const link of links) {
      if (id === active.id) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    }
  }
}

function scheduleUpdate(): void {
  if (scheduled) return;
  scheduled = true;
  window.requestAnimationFrame(updateActiveHeading);
}

if (headings.length > 0 && linksById.size > 0) {
  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate);
  window.addEventListener('hashchange', scheduleUpdate);
  updateActiveHeading();
}

export {};
