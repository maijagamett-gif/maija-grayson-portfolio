/*
 * Portfolio section content. Edit this file to add videos, photos, About photos,
 * or log entries. Leave media paths and URLs empty to keep the reference placeholders.
 */
window.MAIJA_CONTENT = {
  colors: {
    red: '#CE5A43', orange: '#F09367', yellow: '#D9B552',
    pink: '#F0A599', teal: '#889063', cobalt: '#6A1F3A'
  },
  sections: [
    { id: 'adlab', title: 'BYU Adlab', route: '/adlab', color: '#CE5A43' },
    { id: 'videography', title: 'Videography', route: '/videography', color: '#F09367' },
    { id: 'photography', title: 'Photography', route: '/photography', color: '#D9B552' },
    { id: 'passion-project', title: 'Passion Project', route: '/passion-project', color: '#F0A599' },
    { id: 'about', title: 'About Me', route: '/about', color: '#889063' },
    { id: 'logbook', title: 'Log Book', route: '/logbook', color: '#6A1F3A' }
  ],
  labels: {
    aboutTitle: 'About Me', passionTitle: 'Passion Project', logTitle: 'What have I been up to?',
    projects: 'Projects', videos: 'Videos', photographyProjects: 'Projects',
    videoEmpty: 'Video placeholder', printEmpty: 'Print ad placeholder',
    printLabel: 'Print ad', videoLabel: 'Video',
    videoPreviewEmpty: 'Video preview. Add a Vimeo or YouTube link.',
    photoLede: 'photos. Tap any photo to view it large.',
    photoOpen: 'Open photo', aboutHint: 'Tap a bold word or phrase to see its photo.',
    passionEmpty: 'Placeholder page. Work coming soon.',
    videoCategory: 'Videography', adlabCategory: 'BYU Adlab project',
    photoLabel: 'Photo', btsPhoto: 'BTS photo', btsVideo: 'BTS video',
    btsAlt: 'Behind the scenes', logEmpty: 'No entries yet.',
    photoViewer: 'Photo viewer', close: 'Close', previous: 'Previous photo', next: 'Next photo',
    prev: 'Prev', nextText: 'Next', videoTitle: 'video'
  },
  adlab: [
    { id: 'chomps', title: 'Chomps', items: [] },
    { id: 'duraflame', title: 'Duraflame', items: [] },
    { id: 'container-store', title: 'The Container Store', items: [] },
    { id: 'one-off', title: 'One-off Execution', items: [] }
  ],
  videos: [
    { id: 'v1', title: 'Video Title One', url: '' },
    { id: 'v2', title: 'Video Title Two', url: '' },
    { id: 'v3', title: 'Video Title Three', url: '' },
    { id: 'v4', title: 'Video Title Four', url: '' }
  ],
  photoSessions: [
    { id: 's1', title: 'Photo Project One', photos: [] },
    { id: 's2', title: 'Photo Project Two', photos: [] },
    { id: 's3', title: 'Photo Project Three', photos: [] },
    { id: 's4', title: 'Photo Project Four', photos: [] }
  ],
  /* Photo item: {src:'/images/example.jpg', alt:'Description', width:1200, height:1500}. */
  aboutText: "Hi, I’m [[Maija Grayson|name]]. My passion for videography and photography led me to join the [[creative advertising program|program]] at BYU. I gained a passion for creative work from my [[Finnish mother|mother]], who creates art inspired by Scandinavian work. Aside from photography and videography, I like to [[crochet|crochet]], knit, and go on [[outdoor adventures|outdoors]] with my [[husband|husband]], who is from Sweden. And when I have the time, I [[travel|travel]] everywhere. [[Scandinavian countries|scandi]] are always my top choice because of my Finnish heritage, but [[Greece|greece]] is also a top favorite, especially since I speak the Greek language.",
  aboutPhrases: {
    name: { bg: '#CE5A43', fg: '#FFF9EC', src: '' },
    program: { bg: '#F09367', fg: '#1A1A1A', src: '' },
    mother: { bg: '#D9B552', fg: '#1A1A1A', src: '' },
    crochet: { bg: '#F0A599', fg: '#1A1A1A', src: '' },
    outdoors: { bg: '#889063', fg: '#1A1A1A', src: '' },
    husband: { bg: '#6A1F3A', fg: '#FFF9EC', src: '' },
    travel: { bg: '#CE5A43', fg: '#FFF9EC', src: '' },
    scandi: { bg: '#F09367', fg: '#1A1A1A', src: '' },
    greece: { bg: '#6A1F3A', fg: '#FFF9EC', src: '' }
  },
  entries: [
    { project: 'Project Name One', role: 'Your Role Here', date: '2026-11-20', text: 'A paragraph about how the project went goes here. What you did, what you learned, what surprised you.', bts: [{ type: 'image', src: '' }, { type: 'image', src: '' }, { type: 'video', src: '' }] },
    { project: 'Project Name Two', role: 'Your Role Here', date: '2026-10-05', text: 'A paragraph about how the project went goes here. What you did, what you learned, what surprised you.', bts: [{ type: 'image', src: '' }, { type: 'image', src: '' }] }
  ]
};
