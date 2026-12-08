// All interface copy and assistant messages.
//
// Screen copy, assistant messages and recovery messages come from the Figma
// file (Prototype and Assignment pages). Answers to the suggested questions
// ("chips") are not in Figma; they are drafts written to the same prompt
// rules and are marked "Written for the prototype" below.

export interface Chip {
  label: string
  answer: string
}

export interface AssistantContent {
  header?: { title: string; subtitle: string }
  conversation: string
  message: string[]
  chipsLabel: string
  chips: Chip[]
  placeholder: string
}

// Written for the prototype (not in Figma). Frames the live link for people arriving from a job
// application, and holds the demo controls so they don't cover the UI.
export const prototypeBar = {
  label: 'Concept prototype by Subah Shekar',
  note: 'The AI is simulated. Try the flow, or trigger the recovery states in Demo controls.',
  caseStudy: 'Read the case study',
  caseStudyUrl: 'https://www.subahsportfolio.com/ai-website-build',
  demo: 'Demo controls',
}

export const account = {
  user: 'Adam',
  company: 'ACME Health Inc.',
}

export const nav = {
  main: ['Home', 'Patients', 'Orders', 'Catalog', 'Finances', 'Analytics'],
  studio: ['Sites', 'Flows', 'Assets', 'Themes', 'Experiments'],
  marketplace: ['Browse products', 'Apps'],
}

export const home = {
  title: (name: string) => `Nice start, ${name}`,
  subtitle: "You're on your way. Pick up wherever makes sense below.",
  imported: 'Products imported to your catalog',
  cards: {
    storefront: {
      title: 'From zero to storefront',
      body: 'The AI wizard builds a complete, ready-to-sell site around your products — copy, layout, medical flows, and checkout included. Tweak anything, or ship it as is.',
      primary: 'Build my site',
      resume: 'Continue building',
      secondary: 'Explore templates',
    },
    partners: {
      title: 'Choose your partners',
      body: 'Compare clinics on state coverage and visit pricing, then pick the one that fits. Switch anytime.',
      action: 'Choose a clinic',
    },
    domain: {
      title: 'Get a custom domain',
      body: 'Give your store a branded URL that’s easy to find, trust, and remember. Buy a new one or connect a domain you already own.',
    },
    paid: {
      title: 'Get paid',
      body: 'Add the bank account where we send your earnings. Takes about two minutes.',
    },
  },
}

export const builder = {
  title: 'Build site',
  leave: 'Leave',
  askAgent: 'Ask agent',
  back: 'Back',
  next: 'Next',
}

export const leaveDialog = {
  title: 'Leave the builder?',
  body: 'Your progress has been saved. You can come back and continue from where you left off.',
  leave: 'Leave builder',
  stay: 'Keep building',
}

export const vibe = {
  title: 'How would you like to build your site?',
  template: {
    label: 'Use a template',
    body: 'Start with a predefined visual direction and customize it.',
    badge: 'Selected',
    count: '5 templates',
  },
  brand: {
    label: 'Use my brand',
    body: 'Upload existing brand assets and references so the site starts closer to the brand’s current identity.',
    tags: ['Upload assets', 'Brand references'],
  },
  pickTitle: 'Pick a template',
  pickSubtitle: 'A starting point for the look and feel. Nothing is locked in.',
  assistant: {
    conversation: 'New conversation',
    message: [
      'You have two ways to start: Use a template for a faster launch with a proven layout, or Use my brand to build from your existing visual identity.',
      'Choose the one that best fits your next step, and I’ll help you narrow down the right direction.',
    ],
    chipsLabel: 'Try',
    chips: [
      // Written for the prototype (not in Figma)
      {
        label: 'Start with a template',
        answer:
          'Good choice for a quick start. Pick one of the five templates on the left. Each sets your fonts, colors and tone, and you can change all of them later.',
      },
      {
        label: 'Use my brand assets',
        answer:
          'I’ll take you to a short form where you can add your logo, brand guidelines and a few references. Only share what you have.',
      },
      {
        label: 'Show me both',
        answer:
          'A template gives you a finished look in one click. Your brand takes a few more minutes but starts closer to how your business already looks. You can switch at any point.',
      },
      {
        label: 'Compare the two paths',
        answer:
          'Template: fastest, proven layouts, you adjust the look afterwards. My brand: uses your logo, colors and references, so less editing later. Both end with a brand board you review before I build anything.',
      },
    ],
    placeholder: 'Which path should I compare?',
  } satisfies AssistantContent,
}

export const direction = {
  title: 'Define your',
  titleAccent: 'brand direction',
  subtitle: 'Start with what you have. Add inspiration or a few words to shape your brand and site.',
  note: 'You don’t need to complete every section. Share only what’s useful.',
  assets: {
    title: 'Upload existing brand assets',
    badge: 'Recommended · if available',
    lead: 'We’ll use your logo, colors and existing assets where possible.',
    help: 'Logo, brand guidelines and marketing assets. We read PDFs and slide decks too.',
    add: 'Add assets',
    addMore: 'Add more assets',
    uploaded: 'Uploaded',
    noLogo: 'Your files were uploaded, but we couldn’t find a logo. You can continue and add one later in Studio.',
  },
  inspiration: {
    title: 'Add visual inspiration',
    badge: 'Optional',
    help: 'Reference images help us understand the visual direction you prefer.',
    linkPlaceholder: 'Paste a site you like',
    add: 'Add',
    dropTitle: 'Drop reference images',
    dropHelp: 'Sites you like, packaging, photography, icon sets. Up to 8 references.',
    browse: 'Browse files',
    max: 8,
    linkError: 'Couldn’t open link',
    linkErrorBanner: 'We couldn’t open this link. Try another link or upload an image instead.',
    uploadErrorBanner: 'That file didn’t upload. Try again or choose a different file. Your other inputs are safe.',
    linkUnavailable: 'Link unavailable',
    uploadFailed: 'Upload failed',
    website: 'Website',
    saved: 'Saved',
    retry: 'Try again',
    remove: 'Remove',
  },
  describe: {
    title: 'Describe your brand in your own words',
    badge: 'Optional',
    help: 'A few words help shape your site’s tone and personality.',
    placeholder: 'Who you treat and what makes you different. One sentence is enough.',
  },
  skip: 'Continue without brand assets',
}

const directionChips: Chip[] = [
  // Written for the prototype (not in Figma)
  {
    label: 'Which assets should I upload?',
    answer:
      'Your logo matters most, then brand guidelines if you have them. Packaging shots, past ads or a slide deck also help me match your colors and type.',
  },
  {
    label: 'Help me choose references',
    answer:
      'Pick things you’d like your site to feel like, not copy: a competitor’s homepage, packaging you admire, or photography with the right mood. Three or four is plenty.',
  },
  {
    label: 'Help me describe my brand',
    answer:
      'Try one sentence covering who you help and what’s different. For example: “Science-led menopause care for women over 45, without the rushed appointments.”',
  },
  {
    label: 'What can I skip?',
    answer:
      'All of it. Each section is optional. If you skip everything, I’ll start from a neutral direction and you can adjust it on the brand board.',
  },
]

export const directionAssistant = {
  default: {
    header: { title: 'Need a hand?', subtitle: 'Use the form to set your direction, or ask AI for help.' },
    conversation: 'New conversation',
    message: [
      'Use the form to share what you already have. Existing logos, colors, and brand assets help keep your identity consistent.',
      'Add visual references to communicate the direction you prefer. A short written description can also help convey tone or audience.',
      'You don’t need to complete every section — share only what’s useful.',
    ],
    chipsLabel: 'Ask me',
    chips: directionChips,
    placeholder: 'Describe your brand direction...',
  } satisfies AssistantContent,
  uploaded: {
    header: {
      title: 'Ask me',
      subtitle: 'Use the form to share what you already have. Existing logos, colors, and brand assets help keep your identity consistent.',
    },
    conversation: 'New conversation',
    message: [
      'Use the form to share what you already have. Existing logos, colors, and brand assets help keep your identity consistent.',
      'Add visual references to communicate the direction you prefer. A short written description can also help convey tone or audience.',
      'You don’t need to complete every section — share only what’s useful.',
    ],
    chipsLabel: 'Ask me',
    chips: directionChips,
    placeholder: 'Describe your brand direction...',
  } satisfies AssistantContent,
  linkUnavailable: {
    header: { title: 'Ask me', subtitle: 'Your next step, with a little guidance if you need it.' },
    conversation: 'New conversation',
    message: [
      'I couldn’t access that inspiration link. You can try another URL or upload an image instead.',
      'Your brand guidelines and other references are still here. You can keep them while you update this link.',
    ],
    chipsLabel: 'Ask me',
    chips: directionChips,
    placeholder: 'Describe your brand direction...',
  } satisfies AssistantContent,
  uploadFailed: (saved: number) =>
    ({
      header: { title: 'Ask me', subtitle: 'Your next step, with a little guidance if you need it.' },
      conversation: 'New conversation',
      message: [
        'One file didn’t upload. Try uploading it again, or choose a different file.',
        `Your brand guidelines and the ${numberWord(saved)} successful reference${saved === 1 ? '' : 's'} are safe. The failed file is marked in the form so you can see which one needs attention.`,
      ],
      chipsLabel: 'Ask me',
      chips: directionChips,
      placeholder: 'Describe your brand direction...',
    }) satisfies AssistantContent,
  noLogo: {
    header: { title: 'Brand asset review', subtitle: 'Your next step, with a little guidance if you need it.' },
    conversation: 'New conversation',
    message: [
      'I found your brand guidelines and visual references, but couldn’t identify a logo in the uploaded assets.',
      'You can upload a logo now or continue without one. Your other inputs will stay in place, and you can add the logo later in Studio.',
    ],
    chipsLabel: 'Ask me',
    chips: [
      // Written for the prototype (not in Figma)
      {
        label: 'What logo formats work?',
        answer: 'SVG works best because it stays sharp at any size. PNG with a transparent background is fine too.',
      },
      {
        label: 'Can I add a logo later?',
        answer: 'Yes. Go to Studio, then Assets, and upload it there. Your site updates everywhere the logo appears.',
      },
      {
        label: 'Which assets were saved?',
        answer: 'Everything you uploaded is saved and listed in the form. Only the logo is missing.',
      },
      directionChips[3],
    ],
    placeholder: 'Describe your brand direction...',
  } satisfies AssistantContent,
}

export const emptyCatalog = {
  title: 'Add products to get started',
  body: 'Your catalog is empty. Add or import products before building your site so we can create an experience around what you sell.',
  add: 'Add products',
  exit: 'Exit builder',
  status: (n: number) => `Catalog · ${n} products`,
  assistant: {
    header: { title: 'Before you build', subtitle: 'Your next step, with a little guidance if you need it.' },
    conversation: 'New conversation',
    message: [
      'There aren’t any products in your catalog yet. Add or import products first so your site can reflect what you sell.',
      'Once your catalog has products, you can return here and choose a template or use your existing brand.',
    ],
    chipsLabel: 'Ask me',
    chips: [
      // Written for the prototype (not in Figma)
      { label: 'How do I add products?', answer: 'Select Add products to pick from the marketplace, or go to Catalog to add your own one at a time.' },
      { label: 'Can I import a catalog?', answer: 'Yes. In Catalog, choose Import and upload a CSV. I’ll match the columns for you.' },
      { label: 'What products can I sell?', answer: 'Anything in Browse products under Marketplace, plus your own products once a partner clinic approves them.' },
      { label: 'Where is my catalog?', answer: 'It’s in the left menu under Catalog. You’ll come back here when you’re ready to build.' },
    ],
    placeholder: 'Describe your brand direction...',
  } satisfies AssistantContent,
}

export const brandGen = {
  stages: [
    { status: 'Analyzing brand assets...', detail: 'Reading your logo, catalog and inspirations' },
    { status: 'Defining visual direction...', detail: 'Finding a visual language for science-led care' },
    { status: 'Building the color palette...', detail: 'Balancing warm neutrals and complementary tones' },
    { status: 'Matching typography...', detail: 'Pairing expressive headlines with clear, readable text' },
    { status: 'Preparing your brand board...', detail: 'Bringing your assets, colors and typography together' },
  ],
  wait: 'Usually takes 10-15 seconds',
  almost: 'Your brand board is almost ready...',
  assistant: {
    conversation: 'While we build',
    message: [
      'We’re reviewing the brand assets and references you provided to shape the visual direction, colors and typography for your site.',
      'You’ll be able to review and edit the brand board before generating your site. No further input is needed for this step.',
    ],
    chipsLabel: 'What happens next',
    chips: [
      // Written for the prototype (not in Figma)
      { label: 'Review the brand board', answer: 'When this finishes, you’ll see your logo, colors, fonts and art direction on one page, with a preview of your site.' },
      { label: 'Edit colors and typography', answer: 'Every section of the brand board has an Edit button. Changes show in the site preview straight away.' },
      { label: 'Preview the site before launch', answer: 'Yes. After the brand board, I build a draft site. Nothing is published until you choose to publish it.' },
      { label: 'Add more references later', answer: 'You can add references any time in Studio, under Assets. I’ll use them the next time you regenerate.' },
    ],
    placeholder: 'Add notes for the brand board...',
  } satisfies AssistantContent,
}

export const board = {
  title: 'Your brand board',
  subtitle: 'Review and confirm. You can edit every detail later in Studio.',
  previewOnly: 'Preview appearance only',
  light: 'Light',
  dark: 'Dark',
  brand: 'Brand',
  editBrand: 'Edit brand',
  artDirection: 'Art direction',
  editArt: 'Edit art direction',
  colors: 'Color palette',
  editColors: 'Edit colors',
  typography: 'Typography',
  editTypography: 'Edit typography',
  lookFeel: 'Site look & feel',
  lookFeelHelp: 'This preview shows how the selected brand direction could appear on your site.',
  sourceSupplied: 'Source: supplied image',
  sourceImage: 'Source: image',
  sourceTemplate: 'Source: template',
  personality: 'Personality',
  tone: 'Tone',
  headings: 'Headings',
  body: 'Body',
  sample: 'Care that listens',
  sampleSub: 'Licensed U.S. clinicians · 100% online visits · Free shipping',
  footer: 'We’ll use these selections to generate your site. You can edit everything later in Studio.',
  build: 'Build my site',
  done: 'Done',
  assistant: {
    conversation: 'New conversation',
    message: [
      // Written for the prototype (not in Figma;the board screen opens the agent on demand)
      'This is the direction I’ll use for your site. Use the Edit buttons to change anything, and the preview below updates as you go.',
    ],
    chipsLabel: 'Ask me',
    chips: [
      { label: 'Why these colors?', answer: 'They come from your uploaded assets where possible. Without assets, I start from warm neutrals that suit care-focused brands.' },
      { label: 'Make it feel warmer', answer: 'Try a softer accent in Edit colors, or switch headings to Fraunces in Edit typography.' },
      { label: 'Check accessibility', answer: 'Your text and background colors are checked for contrast. I’ll flag it on the board if they’re hard to read.' },
    ],
    placeholder: 'Ask about your brand board...',
  } satisfies AssistantContent,
}

export const siteGen = {
  stages: [
    { status: 'Building your theme...', detail: 'Setting up your site’s visual foundation...' },
    { status: 'Applying brand assets...', detail: 'Adding your brand’s colors, imagery and assets...' },
    { status: 'Creating page structure...', detail: 'Organizing your pages and sections...' },
    { status: 'Finalizing your site...', detail: 'Putting the finishing touches on your site...' },
  ],
  interrupted: {
    crumb: (step: number, total: number) => `Site generation · Step ${step} of ${total} · Interrupted`,
    message: 'We couldn’t finish generating your site. Your progress has been saved, so you can try again without starting over.',
    status: 'Interrupted during finalization · Progress saved',
    preview: 'Saved site preview',
    previewStatus: 'Not yet complete · Not published',
    retry: 'Try again', // Written for the prototype: no action shown in Figma
  },
  assistant: {
    // Written for the prototype: the Figma screens show an Ask agent button here but no panel
    conversation: 'While we build',
    message: [
      'We’re turning your brand board into a draft site: theme first, then your assets, pages and final checks.',
      'Nothing is published yet. You can edit everything in Studio once it’s ready.',
    ],
    chipsLabel: 'What happens next',
    chips: [
      { label: 'What pages will I get?', answer: 'A home page, an about page and the core visit flows: intake, medical profile and checkout. You can add more pages later.' },
      { label: 'Can I change the brand board?', answer: 'Yes. Your brand board stays editable in Studio, under Themes. Changes apply across the whole site.' },
      { label: 'When does it go live?', answer: 'Only when you publish it. Until then, it stays a draft that only your team can see.' },
    ],
    placeholder: 'Ask about your site...',
  } satisfies AssistantContent,
}

export const site = {
  nav: ['Home', 'How It Works', 'Treatments', 'Our Clinicians', 'About', 'FAQ', 'Pricing'],
  cta: 'Start my visit',
  headline: ['Menopause,', 'understood', 'at last.'],
  body: 'Licensed clinicians. Personalized hormone protocols. A care experience designed for the intelligent, unhurried woman who deserves more than a 7-minute appointment.',
  primary: 'Begin Your Free Assessment',
  secondary: 'How It Works',
  trust: ['Licensed U.S. clinicians', '100% online visits', 'Delivered to your door'],
}

export const dashboard = {
  draft: 'Draft',
  manage: 'Manage',
  createPage: 'Create page',
  pages: 'Pages',
  pagesCount: '14 draft',
  managePages: 'Manage pages',
  flows: 'Flows',
  flowsCount: '12 draft',
  createFlow: 'Create flow',
  activity: 'Recent activity',
  edit: 'Edit',
  preview: 'Preview',
  pageList: [
    { name: 'Home', url: '/', edited: 'Edited just now' },
    { name: 'About', url: '/about', edited: 'Edited just now' },
  ],
  flowList: [
    { name: 'Start online visit', url: '/start-online-visit/intake' },
    { name: 'Medical profile', url: '/start-online-visit/medical-profile' },
    { name: 'Checkout', url: '/start-online-visit/checkout' },
  ],
  activityList: [
    { who: 'You', what: 'Generated a site from your brand board.', when: 'Just now' },
    { who: 'John Doe', what: 'Updated the About page hero copy and CTA order.', when: '2m ago' },
    { who: 'John Doe', what: 'Added a new flow step for medical profile intake.', when: '18m ago' },
  ],
}

export const chatFallback =
  // Written for the prototype (not in Figma)
  'This prototype answers the suggested questions above. In the full product, I’d answer this one directly.'

export const restored = 'Welcome back. Your progress was saved, so you can pick up where you left off.' // Written for the prototype (not in Figma)

function numberWord(n: number) {
  return ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'][n] ?? String(n)
}
