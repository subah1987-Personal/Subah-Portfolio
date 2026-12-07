// Everything the assistant says, in one place.
// Each message follows the stage instructions in ../../../prompts/.
// The copy here is a draft written from the case study. Swap in the final
// wording from the Figma file when it's ready.

import type { GenerationStageId } from '../types'

export const start = {
  title: 'How do you want to start?',
  assistant:
    "I'll help you build a website. First, pick a starting point. You can switch later without losing anything you've entered.",
  template: {
    label: 'Start from a template',
    body: "Good if you don't have a logo or brand colors yet. I'll suggest a style, and you can change it.",
  },
  brand: {
    label: 'Use my brand assets',
    body: "Good if you already have a logo, colors or a site you like. I'll build around what you have.",
  },
}

export const inputs = {
  title: 'Tell me about your business',
  assistantTemplate:
    "Pick a template, then tell me a little about your business. Only the first two fields are required. Everything else helps me get closer on the first try.",
  assistantBrand:
    "Add what you have. Only the first two fields are required. Each optional field says how I'll use it, so you can decide what's worth adding.",
  groups: {
    about: { title: 'About your business', hint: 'Required' },
    template: { title: 'Choose a template', hint: 'Required for this path' },
    assets: { title: 'Brand assets', hint: 'Optional' },
    inspiration: { title: 'Inspiration', hint: 'Optional' },
  },
  fields: {
    businessName: {
      label: 'Business name',
      help: 'Shown in your header and used to make a text logo if you skip uploading one.',
    },
    description: {
      label: 'What does your business do?',
      help: 'One or two sentences is enough. I use this to write your tagline and pick a tone.',
      placeholder: 'For example: A neighborhood bakery making sourdough and seasonal pastries.',
    },
    logo: {
      label: 'Logo',
      help: "PNG, JPG or SVG, up to 2 MB. I'll pull your palette from it.",
    },
    colors: {
      label: 'Brand colors',
      help: 'Add up to 3. If you upload a logo too, these take priority.',
    },
    inspirationUrl: {
      label: 'A website you like',
      help: "I'll look at its layout and mood, not copy its content.",
      placeholder: 'https://',
    },
    tone: {
      label: 'How should your site sound?',
      help: 'Pick up to 3.',
    },
  },
  continue: 'Create my brand board',
  requiredMissing: 'Add your business name and a short description to continue.',
}

export const toneOptions = [
  'Friendly',
  'Professional',
  'Playful',
  'Calm',
  'Confident',
  'Warm',
  'Expert',
  'Down to earth',
]

export const generation = {
  title: 'Creating your brand board',
  intro:
    "Here's what I'm doing. When I'm done, you'll review the brand board before I build any pages.",
  stages: {
    reading: {
      label: 'Reading your inputs',
      active: (name: string) => `Reading what you told me about ${name}.`,
      done: 'Inputs read.',
    },
    palette: {
      label: 'Choosing colors',
      active: (source: string) => `Choosing colors ${source}.`,
      done: 'Colors chosen.',
    },
    type: {
      label: 'Pairing fonts',
      active: (tone: string) => `Pairing fonts that feel ${tone}.`,
      done: 'Fonts paired.',
    },
    board: {
      label: 'Putting the brand board together',
      active: () => 'Putting your brand board together.',
      done: 'Brand board ready.',
    },
  } satisfies Record<GenerationStageId, unknown>,
  paletteSource: {
    logo: 'from your logo',
    colors: 'around the colors you added',
    template: 'from your template',
    description: 'to match your description',
  },
}

export const board = {
  title: 'Review your brand board',
  assistant:
    "Here's the direction I'll use for your site. Change anything that doesn't feel right. Your changes update the preview straight away.",
  palette: { title: 'Colors', help: 'Select a swatch to change it.' },
  type: { title: 'Fonts', help: 'Choose a pairing.' },
  tone: { title: 'Voice', help: 'This shapes how I write your pages.' },
  tagline: { title: 'Tagline', help: 'Edit it directly.' },
  preview: 'Preview',
  back: 'Change my inputs',
  continue: 'Looks good, build my site',
}

export const site = {
  title: 'Your site is ready to edit',
  assistant:
    'I built a homepage from your brand board. Select any text to edit it, or ask me to rewrite a section.',
  rewrite: 'Rewrite this section',
  rewriting: 'Rewriting…',
  backToBoard: 'Back to brand board',
  startOver: 'Start over',
  confirmStartOver: 'This clears everything you entered. Start over?',
}

// Recovery states. Each says what happened, that nothing is lost,
// and what to do next.
export const recovery = {
  uploadTooLarge: (sizeMb: string) =>
    `That file is ${sizeMb} MB, which is over the 2 MB limit. Try a smaller version, or skip the logo and I'll make a text logo from your business name.`,
  uploadWrongType:
    "I can't read that file type. Upload a PNG, JPG or SVG, or skip the logo for now.",
  uploadUnreadable:
    "Something went wrong reading that file. Try uploading it again. Everything else you've entered is still here.",
  linkInvalid:
    "That doesn't look like a web address. Check it starts with https://, or leave this blank.",
  linkUnavailable:
    "I couldn't open that site, so I'll skip it. Your other inputs are enough to continue. You can try a different link if you'd like.",
  missingLogo:
    "You didn't add a logo, so I made a text logo from your business name. You can upload one later.",
  interrupted: (doneCount: number, total: number) =>
    `Generation stopped before it finished. I saved the ${doneCount} of ${total} steps that were done, so I'll pick up where I left off.`,
  resume: 'Continue where I left off',
  restartGeneration: 'Start generation again',
  restored:
    'Welcome back. I kept your progress from last time.',
}

export const demo = {
  title: 'Demo controls',
  help: 'Use these to show the recovery states in the prototype.',
  failNextLink: 'Make the inspiration link fail',
  interruptGeneration: 'Interrupt the next generation',
  reset: 'Reset prototype',
}
