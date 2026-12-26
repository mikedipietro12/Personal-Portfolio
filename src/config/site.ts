/**
 * The one place for names, links, panel copy and settings.
 * Change something here and the plaque updates.
 */

export const site = {
  name: 'MIKECLDI',
  title: 'MIKECLDI Memory Center',
  /** The link preview: what people see when the site is shared in a message or post. */
  description: 'Multi-interest storage of: seasons, art, and writing. Handle with curiosity.',
};

/**
 * Google tag. Either a Tag Manager container ID ('GTM-XXXXXXX': GA4 and any other tags are set up inside Tag Manager)
 * or a GA4 Measurement ID ('G-XXXXXXXXXX': loads Google Analytics directly).
 * Blank = no tags. It only loads on the live domain below, so local dev and previews never count as visits.
 */
export const analytics = {
  googleTagId: 'G-GP9F4SR3ZM',
  liveHost: 'mikecldi.ca',
};

export const links = {
  seasonsOfEastVan: 'https://seasonsofeastvan.com',
  soevAbout: 'https://seasonsofeastvan.com/About',
  /** The SOEV Instagram profile, e.g. 'https://www.instagram.com/<handle>/'. Blank = its rectangle shows but isn't a link yet. */
  soevInstagram: 'https://www.instagram.com/seasonsofeastvan/',
  /** Your Substack home, e.g. 'https://yourname.substack.com'. Leave blank until you have it. */
  substack: 'https://mikecldi.substack.com',
  /** Where people can buy the gradebook (your Teachers Pay Teachers store; swap for the product page if you prefer). */
  gradebook: 'https://www.teacherspayteachers.com/store/michael-dipietro',
  atomicSimulations: 'https://atomicsimulations.ca',
  exploreEastVan: 'https://explore.seasonsofeastvan.com',
  yeehawProjects: 'https://www.instagram.com/yeehaw.projects/',
  madelineDixon: 'https://www.instagram.com/madiiiline/',
  alterior: 'https://alterior.ca/',
};

/** Adobe Fonts web project (Futura PT). Add or remove weights in Adobe Fonts; the ID stays the same. */
export const fonts = {
  adobeKitId: 'upb2kxo',
};

/**
 * Writing panel: one column per Substack section, each with a short description and its latest posts.
 * `slug` is the part after /s/ in the section's address (mikecldi.substack.com/s/<slug>).
 * Labels are shown exactly as written here (no forced capitals).
 * Descriptions: one short sentence each.
 */
export const writingSections = [
  { label: 'GENES', slug: 'genes', description: "Audio and visual podcast covering some of the most unique people in Vancouver's art and fashion scene." },
  { label: 'INS(oev)IDE', slug: 'insoevide', description: 'The stories behind Seasons of East Van: the photos, the books, the neighbourhood.' },
  { label: 'DiPartures', slug: 'departures', description: 'Personal essays on relationships, teaching, fatherhood, art and running.' },
];

/**
 * Shown in the middle of the screen when a Writing link grows to fill it, while Substack loads.
 * One entry per line; each line is spread to the same width so the block forms a square.
 */
export const writingFarewell = ['Thanks for', 'Visiting', 'Please', 'Return soon'];

/** How many recent posts each Writing section shows. */
export const postsPerSection = 3;

/**
 * The four seasons, left to right (as on seasonsofeastvan.com). Swap colours freely.
 * The open SOEV panel shows them as four rectangles (one per entry in `soevLinks`, same order), and the click-through
 * sketch of the SOEV homepage uses them as its four photo tiles, captioned with these labels.
 */
export const soevSeasons = [
  { label: 'Fall 2026', colour: '#fd696c' },
  { label: 'Summer 2026', colour: '#ffeea1' },
  { label: 'Spring 2026', colour: '#b2fdb5' },
  { label: 'Winter 2026', colour: '#8edcee' },
];

/**
 * Where each SOEV rectangle goes, left to right (its colour is the season in the same place in `soevSeasons`).
 * `label` is written in the middle of the rectangle; `spoken` is added for screen readers, so the destination is plain.
 * `door` is how the click leaves the page:
 *   'site'  = the four rectangles slide into place on a sketch of the SOEV homepage, then the site loads;
 *   'about' = the same slide, then the sketch's About corner lights up;
 *   'fill'  = the rectangle grows to fill the screen in its own colour (onto a page here: it settles into that page's bar).
 * A blank `href` shows the rectangle and its label without a link.
 */
export const soevLinks: { label: string; spoken: string; href: string; door: 'site' | 'about' | 'fill' }[] = [
  { label: 'Main Website', spoken: 'seasonsofeastvan.com', href: links.seasonsOfEastVan, door: 'site' },
  { label: 'About', spoken: 'the About page on seasonsofeastvan.com', href: links.soevAbout, door: 'about' },
  { label: 'Collaborations', spoken: 'commissions and coverage through Seasons of East Van', href: '/collaborations', door: 'fill' },
  { label: 'Instagram', spoken: 'Seasons of East Van on Instagram', href: links.soevInstagram, door: 'fill' },
];

/** SOEV's own corner navigation, drawn in the click-through sketch. `lightUp` is the corner the About rectangle lights. */
export const soevCorners = {
  topLeft: 'Projects',
  topCentre: 'SoEV',
  topRight: 'Seasons',
  bottom: ['Art', 'Explore', 'Shop', 'About'],
  lightUp: 'About',
};

/** The Memory Center: the red slab in the middle. */
export const memoryCenter = {
  lines: ['MIKECLDI', 'Memory', 'Center'],
  /** Fine print under the slab: one entry per block, like the plaque's two blocks. Set in capitals by CSS. */
  finePrint: [
    'Access to Memory Center now open to all visitors at all hours.',
    'Multi-interest storage: seasons, design, art and writing. Handle with curiosity.',
  ],
  /** Read by screen readers (not shown on the slab). */
  plainLine: "One person's interests in one place: Seasons of East Van, design, art and writing.",
};

export type PanelId = 'soev' | 'writing' | 'design';

export type Panel = {
  id: PanelId;
  /** Used in the open header, the door and page titles. */
  title: string;
  /** Added for screen readers after the visible label, if set. */
  spokenTitle?: string;
  /** Short label shown when another panel is open and this box is narrow. Defaults to title. */
  shortTitle?: string;
  /**
   * What the closed box shows (after the HAL plaque):
   * 'title' = one wide-tracked title; 'spread' = words spread edge to edge (like MAXIMUM RESTRICTED ENTRY);
   * 'tag' = a two-part label like the HAL 9000 tag; 'fine' = a block of fine print.
   */
  closed: 'title' | 'spread' | 'tag' | 'fine';
  /** Open view shows only the preview: no title row or Enter link (the phone stack keeps Enter). */
  bare?: boolean;
  /** For closed: 'tag' — left (blue) and right (black) halves. */
  tag?: [string, string];
  /** For closed: 'fine' — the fine print shown in the box. */
  closedText?: string;
  /** Where the closed label sits: centred, or near the bottom. */
  align: 'center' | 'bottom';
  /** Plain description, read by screen readers (not shown on the box). */
  plainLine: string;
  /** What the Enter link says. */
  enterLabel: string;
  href: string;
  external: boolean;
  /** Relative width when every panel is closed. */
  rest: number;
};

/** Side panels in plaque order. The Memory Center sits between the 2nd and 3rd. */
export const panels: Panel[] = [
  {
    id: 'soev',
    title: 'Seasons of East Van',
    shortTitle: 'SOEV',
    closed: 'spread',
    bare: true,
    align: 'center',
    plainLine: 'A seasonal photo project and shop from East Vancouver. Opens seasonsofeastvan.com.',
    enterLabel: 'Enter seasonsofeastvan.com',
    href: links.seasonsOfEastVan,
    external: true,
    rest: 5.8,
  },
  {
    id: 'design',
    title: 'Design & Art',
    closed: 'tag',
    bare: true,
    tag: ['Design', 'Art'],
    align: 'center',
    plainLine: "Websites and teaching tools I've built, plus illustrations and commissions.",
    enterLabel: 'Enter Design & Art',
    href: '/design',
    external: false,
    rest: 2.3,
  },
  {
    id: 'writing',
    title: 'Writing',
    closed: 'fine',
    bare: true,
    closedText: 'Written matter. Subjects vary. New entries arrive on Substack. Read at your own pace.',
    align: 'bottom',
    plainLine: 'Three series on Substack: GENES, INS(oev)IDE and DiPartures. Opens Substack.',
    enterLabel: 'Read on Substack',
    href: links.substack,
    external: true,
    rest: 5,
  },
];

/**
 * The two columns that grow under the DESIGN | ART tag when the panel opens.
 * Same order as the tag: left (blue) then right (black).
 */
/**
 * The two Design & Art paths. Each has its own page, topped by a bar in its tag colour reading
 * "MIKECLDI: DESIGN" / "MIKECLDI: ART". `bar` picks the colour: 'blue' or 'black'.
 */
export const designPaths = [
  { label: 'Design', description: 'Websites & teaching tools', href: '/design', bar: 'blue' },
  { label: 'Art', description: 'Illustrations & commissions', href: '/art', bar: 'black' },
] as const;

/**
 * The open Design & Art panel sketches what's underneath: one small line drawing per website in `designWorks`
 * (Design column), and the first few stacks from `artWorks` (Art column). How many stacks to sketch:
 */
export const artPreviewStacks = 4;

/**
 * The Design page: one exhibit per project, top to bottom. Each is a large screenshot in a black keyline
 * with a museum-style placard beside it.
 * `shots` is the gallery, in order: each `image` is a file name in src/assets/images/programs/ (drop a new screenshot
 * there and name it here) with its `alt` text. The first one shows when the page loads.
 * `finePrint` is plaque-speak (set in capitals by CSS; short words, it's justified).
 * `plainLine` says plainly what it is and who it's for.
 * DRAFT copy: not yet through a content-writer pass.
 */
export const designWorks = [
  {
    id: 'explore',
    title: 'Explore East Van',
    shots: [
      { image: 'explore.png', alt: 'The Explore homepage: "Let’s get you out of downtown and into East Vancouver", above buttons for Commercial Drive, East Village, Mount Pleasant and Chinatown.' },
      { image: 'explore-all-spots.png', alt: 'All the spots on Commercial Drive: a grid of photo cards, each with a short note, tags and a + button to add it to your route.' },
      { image: 'explore-route.png', alt: 'A guided route, "A Quick Afternoon in Mt. Pleasant": a drawn street map with 16 numbered stops beside a list of the stops with photos.' },
    ],
    finePrint: 'Website. A walking guide to East Van. Take a set tour or build your own. Downtown not included.',
    plainLine: "A guide to the East Vancouver places I love. Follow one of my walking tours or make your own, and get out of your usual routine.",
    linkLabel: 'Enter explore.seasonsofeastvan.com',
    href: links.exploreEastVan,
  },
  {
    id: 'atomic-simulations',
    title: 'Atomic Simulations',
    shots: [
      { image: 'atomic-simulations.png', alt: 'The Chemistry 11H course page on Atomic Simulations: six unit cards, each with a simulation drawing, from Atomic Structure to Thermochemistry.' },
      { image: 'atomic-equilibrium.png', alt: 'The AP Chemistry Unit 2 Equilibrium page: four cards for the Guide, Sandbox, Equilibrium Simulations and ICE Tables.' },
      { image: 'atomic-sandbox.png', alt: 'The Equilibrium Sandbox: N2O4 and NO2 molecules moving in a sealed vessel, with temperature controls and live graphs of amounts and rates over time.' },
    ],
    finePrint: 'Website. Chemistry simulations for BC classrooms. Free to all students. No lab coat required.',
    plainLine: "Free chemistry simulations I built for BC Chemistry 11 and 12, showing each idea the way it's taught in class.",
    linkLabel: 'Enter atomicsimulations.ca',
    href: links.atomicSimulations,
  },
  {
    id: 'gradebook',
    title: 'Standards Gradebook',
    shots: [
      { image: 'gradebook.png', alt: 'The Standards Gradebook showing a sample class: a grid of students against Questioning & Predicting assignments, each cell a colour-coded ES, MS, PS or NS chip, with a year-to-date percentage per student.' },
      { image: 'gradebook-student.png', alt: 'One student’s page in the gradebook: a standing for each competency, the latest assignment’s scores, scores by competency and a term comment box.' },
      { image: 'gradebook-notes.png', alt: 'The discussion notes grid: a card per student with quick buttons for contributions and skills, and their anecdotal notes listed below.' },
    ],
    finePrint: 'One HTML file. A gradebook for teachers who grade by standards. No account. No cloud. Grades stay on your own computer.',
    plainLine: "The standards-based gradebook I built for my own classes: score each competency, track class discussions, and draft report card comments, all in one file that runs in the browser.",
    linkLabel: 'Enter the store',
    href: links.gradebook,
  },
];

/**
 * The Art page: a table of stacks, one stack per work. Selecting a stack slides it open in a line (the drawer),
 * and selecting a piece lifts it up for a closer look with its caption.
 * - `kind` (optional): free text for the first item of the placard's small-caps line, e.g. 'Mixed media, sold'.
 *   Only when Mike gives one; leave it out otherwise.
 *   `with` names collaborators or clients (optional).
 * - `pieces`, in order: the FIRST piece is the finished work and sits on top of the stack. The rest are process
 *   (thumbnails, sketches, linework, flats…) and slide out in the order listed. A work can be a single piece.
 *   Each `image` is a file name in src/assets/images/illustration/ (drop the JPEG there and name it here).
 *   `caption` is short ("Sketch", "Flats", "Final"); `alt` says what the picture shows, for screen readers.
 *   `note` (optional): a sentence or two about that piece, shown under its caption when it's picked up.
 *   `video` (optional): a file name in src/assets/video/ (a web-sized .mp4, ideally under 10 MB). Picking the piece up
 *   plays it with sound; `image` is then its still, in the same proportions.
 * - `writeup`: a few plain sentences about the work. It rides along at the end of the drawer as a placard.
 * - `writeupLinks` (optional): words in the write-up to turn into links. Each `text` must appear in the write-up
 *   exactly as written; its first match becomes a link to `href` (put the address in `links` above).
 * Leave the list empty and the page shows its stand-by line.
 */
export type ArtWork = {
  id: string;
  title: string;
  kind?: string;
  year: string;
  with?: string;
  writeup: string;
  writeupLinks?: { text: string; href: string }[];
  pieces: { image: string; caption: string; alt: string; note?: string; video?: string }[];
};
/*
 * Write-ups, kinds, years and piece notes: in Mike's words, edited for grammar only (2026-12-17).
 * Template: design/art-descriptions.md
 */
export const artWorks: ArtWork[] = [
  {
    id: 'ham-on-ham',
    title: 'Ham on Ham',
    kind: 'Mixed media, sold',
    year: 'Summer 2026',
    writeup: 'Part of the Ham on Ham group art show by Yeehaw Projects. This was the first art show I have participated in. My piece was inspired by my love for Looney Tunes cartoons and the absurdity of the prompt. It was the first thing that popped into my mind when RJ pitched my involvement in the show.',
    writeupLinks: [{ text: 'Yeehaw Projects', href: links.yeehawProjects }],
    pieces: [
      { image: 'ham-on-ham-1911.jpg', caption: 'Final', alt: 'A cartoon pig girl in a red dress riding a ham through the air, painted in a cream oval on navy, framed by a border of vintage SPAM labels.' },
      { image: 'ham-on-ham-1258.jpg', caption: 'First pass', alt: 'An early version on the easel: the pig girl alone on a rough cream patch over a blue painted board.' },
      { image: 'ham-on-ham-1910.jpg', caption: 'Painted', alt: 'The finished painting flat on a work table, the pig girl riding a ham in a cream oval, acrylic paint tubes behind.' },
      { image: 'ham-on-ham-1892.jpg', caption: 'Labels', alt: 'Close-up of SPAM can labels laid over the painted board, ready to become the frame.' },
    ],
  },
  {
    id: 'luna-and-hobbes',
    title: 'Luna and Hobbes',
    kind: 'Digital photos',
    year: 'Spring 2026',
    writeup: 'As a massive fan of Bill Watterson and Calvin and Hobbes, I figured my daughter was at the perfect age to achieve this “cover”.',
    pieces: [
      { image: 'final.jpg', caption: 'Final', alt: 'A comic page titled "Luna and Hobbes, inspired by Watterson": panels of a young girl in a striped shirt pulling faces, ending with a drawn panel of two parents saying "These pictures will remind us we saw trouble coming a mile away."' },
    ],
  },
  {
    id: 'house-watercolour',
    title: 'Cindy House Portrait',
    kind: 'Pen and watercolour, commission',
    year: 'Fall 2026',
    writeup: 'My brother had been asking me to do an illustration or painting of his home. After three different tries over the last year with acrylic on canvas, I finally decided to lean into my love for watercolours and was able to produce this over a few sittings.',
    pieces: [
      { image: 'img-3589.jpg', caption: 'Final', alt: 'A pen and watercolour painting of a green split-level house, number 15, with a lawn, shrubs and a grey driveway under a blue sky.' },
      { image: 'img-3395.jpg', caption: 'Linework', alt: 'The same house drawn in fine pen on watercolour paper, taped down to the desk beside a ruler.' },
    ],
  },
  {
    id: 'painting-practice',
    title: 'Painting Practice',
    kind: 'Acrylic and watercolour',
    year: '2024–2026',
    writeup: 'A collection of practice paintings from the past few years.',
    pieces: [
      { image: 'painting-dd614.jpg', caption: 'Reid Sunset', note: 'Acrylic on canvas painting based on a photo I took a few years ago. One of my favourite works to date.', alt: 'A thick acrylic painting of an orange sunset behind dark mountains and clouds, reflected in the water, propped on an easel.' },
      { image: 'painting-9575.jpg', caption: 'Bungalow', note: 'Acrylic on canvas of my favourite house in East Van.', alt: 'A painting of a white bungalow with striped awnings behind a picket fence, on an easel with the reference photo clipped above.' },
      { image: 'painting-2263.jpg', caption: 'March to the World Cup', note: 'Some watercolour practice from summer 2026: the March to the World Cup.', alt: 'A watercolour sketchbook page of a crowd gathered under a highway overpass, red smoke rising to one side.' },
      { image: 'painting-2733.jpg', caption: 'Summer run club', note: 'Some watercolour practice from summer 2026: our summer run club.', alt: 'A watercolour sketchbook page of six friends posing by the water, a child in a stroller in front of them.' },
      { image: 'painting-7690.jpg', caption: 'Hoods', note: 'Part of a small run of zines I made in the spring of 2025. The ROSSO zine was a collection of photos of everyone in the neighbourhood wearing or having pops of red in their outfits. The zines came with a small 3×4 hood watercolour to commemorate this season of red.', alt: 'A scatter of small watercolour cards, each a close-up of a car headlight or tail light in pinks and oranges.' },
      { image: 'painting-3003.jpg', caption: 'With Luna', note: 'A fun collaborative art piece with my daughter. I have been exploring how we can continue to work together to make art that we both enjoy the process of.', alt: 'A collage of a pink Beetle on a road with paper trees, pom-pom flowers and star stickers, signed Mike and Luna.' },
    ],
  },
  {
    id: 'vintage-sponsor',
    title: 'You are not following VINTAGESPONSOR',
    year: 'Spring 2026',
    writeup: 'A quick collaborative video inspired by an old ’90s commercial, to launch VintageSponsor’s (forced) new Instagram handle.',
    pieces: [
      { image: 'vintage-sponsor.jpg', video: 'vintage-sponsor.mp4', caption: 'Video', alt: 'White capitals on a black screen: You’re not following @VintageSponsor. The lines that follow say the account was deleted after 11 years and 62,000 followers, then ask you to follow @vintagesponsordotcom.' },
    ],
  },
  {
    id: 'soev-show',
    title: 'Seasons of East Van show',
    kind: 'Art show',
    year: '2026',
    writeup: 'For my magazine release party this year, all photos from the book were displayed with the original cover artwork by Madeline Dixon. Framed prints were also displayed. The location was Alterior.',
    writeupLinks: [
      { text: 'Madeline Dixon', href: links.madelineDixon },
      { text: 'Alterior', href: links.alterior },
    ],
    pieces: [
      { image: 'img-3596.jpg', caption: 'The wall', alt: 'A large white wall in a warehouse covered in a grid of hundreds of small portrait photos, four colourful square prints in the middle.' },
      { image: 'img-3612.jpg', caption: 'Prints', alt: 'Small framed photographs hung in a loose row along a white brick wall, a stool to one side.' },
    ],
  },
  {
    id: 'southridge-alveole',
    title: 'Southridge × Alvéole honey label',
    kind: 'Watercolour, markers, digital composition',
    year: '2026',
    writeup: 'A collaborative label submission for the inaugural honey jar of the Southridge School bee project.',
    pieces: [
      { image: 'south-ridge-ave.jpg', caption: 'Label', alt: 'A honey jar label: hand-drawn bees and a crowned queen bee cut out like stickers over green hills and wooden hives, with label text in typewriter type.' },
    ],
  },
  {
    id: 'les-misfits-jersey',
    title: 'Les Misfits bike jersey',
    kind: 'Digital (Procreate)',
    year: 'Fall 2026',
    writeup: 'My brother pitched me an idea for a bike jersey he wanted to get for his father-in-law. The simple idea was “a cartoon logo of a guy riding on a bike through NOTL”. With him being French, I went straight away to reference photos of Tintin. Here is the result.',
    pieces: [
      { image: 'les-misfits-jersey.jpg', caption: 'Final', alt: 'An oval illustration in a clean ligne-claire style of a cheerful cyclist in a yellow jersey waving, a baguette strapped to his back, on a dirt road through vineyards.' },
      { image: 'les-misfits-sketches.jpg', caption: 'Sketches', alt: 'An open sketchbook with pen studies for the jersey: the cyclist’s head from several angles, a side view of him riding with a baguette in his backpack, and the waving rider coming down the road past a fence post.' },
    ],
  },
  {
    id: 'personal-soev',
    title: 'Personal SOEV Artwork',
    kind: 'Digital',
    year: '2018–present',
    writeup: 'A collection of designs and images of my own creation for SOEV.',
    pieces: [
      { image: 'jp-logo.jpg', caption: 'Wordmark', alt: 'SEASONS OF, in white on black bars, alternating with EAST VAN in tall thin black capitals, repeated down the page.' },
      { image: 'powerslide-ev.jpg', caption: 'Powerslide', alt: 'A halftone black and white photo of a skateboarder’s legs mid-powerslide on a city street, between the words SEASONS OF and EAST VAN.' },
      { image: 'soev-squares-shirt.jpg', caption: 'SOEV Squares T-shirt', alt: 'Four squares lettered S, O, E, V, each with the same line drawing of a crouching photographer in a cap; the O square is filled in red.' },
      { image: 'poster.jpg', caption: 'SoEV 2026 magazine release poster', alt: 'A tall poster of four colour blocks in blue, olive, red and ochre, announcing the SoEV 2026 Magazine Release Party, November 21st at Alterior, 1705 Venables.' },
      { image: 'img-0688.jpg', caption: 'SOEV 2025 book launch poster', alt: 'A sage green poster with two olive molecule models lettered S-O-E-V and A-L-T, announcing the SOEV 2025 book launch at Alterior, December 14, 4 to 7pm.' },
      { image: 'skateboarding-overlapping-letters.jpg', caption: 'Skateboarding Seasons', alt: 'The word SEASONS in heavy letters that overlap in see-through red, yellow, green and purple on a pale blue band.' },
      { image: 'the-drive-iso.jpg', caption: 'The Drive', alt: 'An isometric illustration of a corner shop, red upper storey and green lower, with a black DRIVE 1997 sign over the door and a sandwich board on the sidewalk.' },
    ],
  },
  {
    id: 'designs-for-friends',
    title: 'Designs for friends',
    kind: 'Digital, for fun',
    year: '2016–present',
    writeup: 'Some designs I have done for friends over the years, usually “bootlegs” or drawings.',
    pieces: [
      { image: 'nnrc-shirt-2024.jpg', caption: 'No Name Run Club', alt: 'A yellow shirt design for No Name Run Club: the Vancouver skyline and mountains reflected in pink, with silhouetted runners, a stroller and a dog along the bottom.' },
      { image: 'friends-pf-shirt.jpg', caption: 'Park & Fifth', alt: 'A line drawing of the Park & Fifth storefront under the word RAILTOWN in outlined block letters, with store hours and the address, 439 Railway St.' },
      { image: 'friends-ar-player-card.jpg', caption: 'Player card', alt: 'A retro basketball trading card for Andrew Rowan, University of Winnipeg, with a photo, college stats and a joking bio.' },
      { image: 'friends-sorry-winni.jpg', caption: 'I’m Sorry', alt: 'A sports-style logo reading I’M SORRY in navy italic letters inside a red ring, with a small jet and a hockey stick tail.' },
      { image: 'whitecaps-stub.jpg', caption: 'Whitecaps T-shirt', alt: 'Three redrawn Whitecaps ticket stubs for Game 9, Section 204, Row J, each with a different club logo and row colour.' },
      { image: 'whitecaps-ticket.jpg', caption: 'Whitecaps: the original stub', alt: 'A worn vintage Vancouver Whitecaps ticket stub: Game 4, Sunday June 9, Section U, Row 40, Seat 21, three dollars.' },
    ],
  },
];

/**
 * Collaborations through Seasons of East Van: the /collaborations page, reached from the green SOEV rectangle.
 * A green bar ("MIKECLDI: COLLABORATIONS"), a plain line, then one list per group, top to bottom.
 * Each link opens in a new tab.
 */
export const soevCollaborations = {
  label: 'Collaborations',
  plainLine: 'Work made with others through Seasons of East Van, and the people who wrote about it.',
  groups: [
    {
      title: 'Commissions',
      items: [
        { label: 'CBC News: Valley Buds', href: 'https://www.cbc.ca/news/canada/british-columbia/valley-buds-farm-flowers-csa-antisocial-skate-shop-1.5288303' },
        { label: 'CBC News: Slice of Life', href: 'https://www.cbc.ca/news/canada/british-columbia/slice-life-east-vancouver-creator-network-1.5190851' },
        { label: 'gravitypope journal: Vancouver staff styles, spring 2024', href: 'https://www.gravitypope.com/blogs/journal/seasons-of-east-van-gravitypope-vancouver-staff-styles-spring-24' },
        { label: 'gravitypope journal: Seasons of East Van staff styles', href: 'https://www.gravitypope.com/blogs/journal/seasons-of-east-van-staff-styles' },
        { label: 'The Georgia Straight, 2 April 2026: cover photos (PressReader)', href: 'https://www.pressreader.com/canada/the-georgia-straight/20260402/page/1' },
      ],
    },
    {
      title: 'Coverage',
      items: [
        { label: "The Georgia Straight: What's in your fridge? Mike DiPietro from Seasons of East Van", href: 'https://www.straight.com/music/whats-in-your-fridge-mike-dipietro-from-seasons-of-east-van' },
        { label: 'YouTube: Seasons of East Van, by Derek Kwan', href: 'https://www.youtube.com/watch?v=X5BjaXQt6Zs' },
        { label: 'YouTube: Other Side of the Lens', href: 'https://www.youtube.com/watch?v=bHPC_9ERsLk' },
      ],
    },
  ],
};

/**
 * Contact: the small plate that hangs under the plaque while the red slab is hovered (always shown under the phone
 * stack), and the /contact page it leads to (red bar, a commissions placard, the address and a form).
 * Copy marked DRAFT is a placeholder until Mike approves it.
 */
export const contact = {
  /** On the hanging plate and in the page's bar: MIKECLDI: CONTACT */
  label: 'Contact',
  href: '/contact',
  /** The address shown on the page, e.g. 'name@example.com'. Leave blank to hide it. */
  email: '',
  /**
   * Where the form sends: FormSubmit (formsubmit.co), which emails each message to you. The code is FormSubmit's alias
   * for the inbox (the same one Atomic Simulations uses), so the address isn't in the page source.
   * Leave blank to hide the form (the dev server still shows it, with a note).
   */
  formEndpoint: 'https://formsubmit.co/655c74f989bdf81dd5e0f824de44321c',
  /** Subject line of the email each form message arrives as. */
  formSubject: 'New message from mikecldi.ca',
  /** Read by screen readers after "Contact" on the homepage plate; also the page's link preview. DRAFT */
  plainLine: 'Get in touch about commissions, collaborations, or anything else.',
  /** The placard beside the form. DRAFT */
  placardTitle: 'Commissions',
  commissions: 'Commission, collaboration or question? Send a message.',
  formTitle: 'Send a message',
  sent: "Message received. I'll reply by email.",
  failed: "That didn't send. Please try again, or email me instead.",
  /** Shown when neither an address nor a form is set yet. */
  standBy: 'Contact details arriving. Please stand by.',
};

/** Relative width of the Memory Center slab when every panel is closed. */
export const memoryCenterRest = 5.4;

/** Prefix an internal path with the site's base path (for GitHub Pages project URLs). */
export function url(path: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return `${base}${path.startsWith('/') ? path : `/${path}`}`;
}
