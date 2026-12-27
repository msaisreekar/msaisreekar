// Everything the README shows about you, your skills and your startups.
export const profile = {
  name: 'Sai Sreekar',
  place: 'Hyderabad, India',
  label: 'Sai Sreekar, Hyderabad, India. Four pixel mascots, ChatGPT, Claude, Gemini and Muse, stroll past the Charminar.',
};

// These names move through the squares of the activity tracker, the first one in front.
export const names = ['ChatGPT', 'Claude', 'Gemini', 'Muse'];

// Each section is a heading with its tiles.
// To add a tile: put 2 to 5 stills in assets/source/<id>/, add an entry here and run the build.
//   line   the subtitle
//   short  a shorter subtitle for phones, where the tiles get very small
//   from   which part of each still to keep when it is cropped: 'top' or 'centre'
export const sections = [
  {
    title: 'Open source projects',
    tiles: [
      {
        id: 'best-version',
        name: 'Best Version',
        line: 'Redesign a site, keep every version',
        short: 'Website versions',
        link: 'https://github.com/msaisreekar/best-version',
        slides: ['flip-v2.webp', 'flip-v3.webp', 'mix.webp', 'choose.webp'],
      },
    ],
  },
  {
    title: 'Startups',
    tiles: [
      {
        id: 'websitegpt',
        name: 'WebsiteGPT',
        line: 'Websites and apps for businesses',
        short: 'Websites and apps',
        link: 'https://websitegpt.in/',
        from: 'top',
        slides: ['home.webp', 'stern.webp', 'aranya.webp', 'ghaani.webp', 'shipzoro.webp'],
      },
      {
        id: 'adai-creations',
        name: 'ADAI.Creations',
        line: 'AI video ads for Indian brands',
        short: 'AI video ads',
        link: 'https://adaicreations.in/',
        slides: ['desi-chowrastha.webp', 'mr-krisps.webp', 'last-class.webp', 'skool-axis.webp', 'wholesale-plots.webp'],
      },
    ],
  },
];
