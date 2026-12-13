import { seed } from './studio.js';

export function applyV6Updates(content) {
  if (content.v6UpdatesApplied) return false;
  content.adlab ||= structuredClone(seed.adlab);
  const seedById = new Map(seed.adlab.map(project => [project.id, project]));
  for (const [id, insight] of Object.entries({
    chomps: 'Chomps is the snack that survives.',
    duraflame: 'Duraflame is a simple start.',
    'container-store': "It's harder to be messy with the Container Store."
  })) {
    const project = content.adlab.find(item => item.id === id);
    if (project) project.insight = insight;
  }

  const duraflame = content.adlab.find(item => item.id === 'duraflame');
  const seedDuraflame = seedById.get('duraflame');
  if (duraflame && seedDuraflame) {
    for (const group of duraflame.groups || []) {
      if (group.kind === 'row') {
        for (const part of group.parts || []) {
          const source = seedDuraflame.groups.find(item => item.kind === 'row')?.parts?.find(item => item.label === part.label);
          if (!source) continue;
          if (part.label === 'Social') part.src = source.src;
          else if (source.src) Object.assign(part, { src: source.src, width: source.width, height: source.height, alt: source.alt });
        }
      } else if (group.kind === 'prints') {
        const source = seedDuraflame.groups.find(item => item.kind === 'prints');
        (group.items || []).forEach((item, index) => {
          const image = source?.items?.[index];
          if (index < 2 && image?.src) Object.assign(item, { src: image.src, width: image.width, height: image.height, alt: image.alt });
        });
      }
    }
  }

  const lifeBio = structuredClone(seedById.get('lifebio-dementia'));
  const oldIndex = content.adlab.findIndex(item => item.id === 'one-off' || item.id === 'lifebio-dementia');
  if (lifeBio && oldIndex >= 0) content.adlab.splice(oldIndex, 1, lifeBio);
  else if (lifeBio) content.adlab.splice(Math.min(3, content.adlab.length), 0, lifeBio);
  content.ABOUT_FILM = structuredClone(seed.ABOUT_FILM);
  for (const video of content.videos || []) if (typeof video.description !== 'string') video.description = '';
  content.v6UpdatesApplied = true;
  return true;
}
