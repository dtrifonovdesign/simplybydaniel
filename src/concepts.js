// The designs in the "Concept work" gallery. To add one, put its files in public/concepts/<name>/ and add an item here.
//   type: 'video'  src = an .mp4, optional poster (image shown before play)
//   type: 'image'  src = an image (.webp, .jpg, .png)
//   type: 'page'   src = a page that opens inside the gallery
// Keep paths starting with ./concepts/ . `note` is the small caption under the design, and `href` (optional)
// adds an "Open full page" link (change its wording with `hrefLabel`).
export const CONCEPTS = [
  {
    title: 'Honda Passport',
    note: 'A bolder homepage with a 3D model of the car. Unofficial concept, not affiliated with Honda. 3D model by BMW’s lost proxy (Sketchfab, CC BY).',
    type: 'video',
    src: './concepts/honda/passport.mp4',
    poster: './concepts/honda/poster.webp',
  },
  {
    title: 'Coca-Cola',
    note: 'A louder, friendlier homepage. Unofficial concept, not affiliated with Coca-Cola.',
    type: 'image',
    src: './concepts/coca-cola/screenshot.webp',
  },
  {
    title: 'craigslist',
    note: 'Unofficial concept by Simply, not affiliated with craigslist. A warmer craigslist where every listing can say who had the item before. Open the page to try it.',
    type: 'image',
    src: './concepts/craigslist/screenshot.webp',
    href: './concepts/craigslist/',
    hrefLabel: 'Open the interactive page ↗',
  },
  {
    title: 'Vindra',
    note: 'A concept by Simply for a made-up wind energy brand. The tower builds itself, the blades lock on and spin, and the clean energy counter follows the rotor. Move your cursor to spin it faster.',
    type: 'page',
    src: './concepts/vindra/',
    href: './concepts/vindra/',
    hrefLabel: 'Launch the full animation ↗',
  },
  {
    title: 'Sky',
    note: 'A personal landing page where a flock of pixel birds drifts across the sky and follows your cursor. Open the page and move your mouse.',
    type: 'image',
    src: './concepts/birds-in-the-sky/screenshot.webp',
    href: './concepts/birds-in-the-sky/',
    hrefLabel: 'Open the interactive page ↗',
  },
  {
    title: 'Longshot',
    note: 'A free sniper game that plays in your browser, built and designed by Simply. Read the wind, hold the scope, take the shot. Works on desktop and phone.',
    type: 'image',
    src: './concepts/longshot/screenshot.webp',
    href: 'https://playlongshot.app',
    hrefLabel: 'Play Longshot ↗',
  },
];
