// Every project on the portfolio page, in the order they sit on the 3D ring. To add one, put a 16:10
// screenshot in public/portfolio/<id>/ (or public/concepts/<id>/) and add an item here.
//   links   buttons under the project. The first is the main one, and clicking the front screen opens it.
//           { label, href } opens a page; { label, view: 'video' | 'image', src } opens it on this page.
//   cover   optional logo or artwork for the ring (tools/make-covers.py); the list below keeps `image`
//   video   optional clip that plays on the screen while it is at the front
// Paths are relative to /portfolio/.
export const PROJECTS = [
  {
    id: 'briks',
    title: 'Briks Contracting',
    kind: 'Brand and website',
    note: 'Brand identity and website for a premium flooring company in Minnesota. A wooden plank forms the I.',
    image: './briks/screenshot.webp',
    cover: './briks/cover.webp',
    links: [
      { label: 'Visit briksco.com ↗', href: 'https://briksco.com' },
      { label: 'Read the case study', href: '../case-studies/briks/' },
    ],
  },
  {
    id: 'ge-tile',
    title: 'G&E Tile and Flooring',
    kind: 'Website',
    note: 'A website for a Twin Cities tile and flooring company, with 3D boards and tiles that follow your cursor.',
    image: './ge-tile/screenshot.webp',
    cover: './ge-tile/cover.webp',
    links: [{ label: 'Visit gregstilepro.com ↗', href: 'https://gregstilepro.com' }],
  },
  {
    id: 'pashas-home-watch',
    title: 'Pasha’s Home Watch',
    kind: 'Brand and website',
    note: 'A logo and website for a home check-up business near Chanhassen, with a smiling bald eagle and a map of the area it serves.',
    image: './pashas-home-watch/screenshot.webp',
    cover: './pashas-home-watch/cover.webp',
    links: [{ label: 'Visit pashahw.com ↗', href: 'https://pashahw.com' }],
  },
  {
    id: 'mena-influence',
    title: 'Shifting Influence',
    kind: 'Interactive data concept',
    note: 'A 3D map comparing US and Chinese influence across the Middle East and North Africa over twenty years. A concept, not an official AFPC publication.',
    image: './mena-influence/screenshot.webp',
    cover: './mena-influence/cover.webp',
    links: [{ label: 'Explore the map ↗', href: 'https://menainfluence.simplyfordevs.com' }],
  },
  {
    id: 'longshot',
    title: 'Longshot',
    kind: 'Browser game',
    note: 'A free sniper game that plays in your browser. Read the wind, hold the scope, take the shot.',
    image: '../concepts/longshot/screenshot.webp',
    cover: './longshot/cover.webp',
    links: [{ label: 'Play Longshot ↗', href: 'https://playlongshot.app' }],
  },
  {
    id: 'vindra',
    title: 'Vindra',
    kind: 'Concept',
    note: 'A made-up wind energy brand. The tower builds itself, the blades lock on, and your cursor spins them faster.',
    image: './vindra/screenshot.webp',
    cover: './vindra/cover.webp',
    links: [{ label: 'Launch the animation', href: '../concepts/vindra/' }],
  },
  {
    id: 'honda',
    title: 'Honda Passport',
    kind: 'Concept redesign',
    note: 'A bolder homepage with a 3D model of the car. Unofficial concept, not affiliated with Honda. 3D model by BMW’s lost proxy (Sketchfab, CC BY).',
    image: '../concepts/honda/poster.webp',
    video: '../concepts/honda/passport.mp4',
    links: [{ label: 'Watch the walkthrough', view: 'video', src: '../concepts/honda/passport.mp4' }],
  },
  {
    id: 'craigslist',
    title: 'craigslist',
    kind: 'Concept redesign',
    note: 'A warmer craigslist where every listing can say who had the item before. Unofficial concept, not affiliated with craigslist.',
    image: '../concepts/craigslist/screenshot.webp',
    cover: './craigslist/cover.webp',
    links: [{ label: 'Try the page', href: '../concepts/craigslist/' }],
  },
  {
    id: 'birds-in-the-sky',
    title: 'Sky',
    kind: 'Concept',
    note: 'A personal landing page where a flock of pixel birds drifts across the sky and follows your cursor.',
    image: '../concepts/birds-in-the-sky/screenshot.webp',
    cover: './birds-in-the-sky/cover.webp',
    links: [{ label: 'Try the page', href: '../concepts/birds-in-the-sky/' }],
  },
  {
    id: 'coca-cola',
    title: 'Coca-Cola',
    kind: 'Concept redesign',
    note: 'A louder, friendlier homepage. Unofficial concept, not affiliated with Coca-Cola.',
    image: '../concepts/coca-cola/screenshot.webp',
    cover: './coca-cola/cover.webp',
    links: [{ label: 'Try the page', href: '../concepts/coca-cola/' }],
  },
];
