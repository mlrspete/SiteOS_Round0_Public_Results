/** Fixed brief copy — do not rewrite claims. */

export const brand = 'Serein'

export const nav = [
  { id: 'studios', label: 'Studios' },
  { id: 'approach', label: 'Approach' },
  { id: 'process', label: 'Process' },
  { id: 'questions', label: 'Questions' },
]

export const primaryAction = 'Plan your studio'

export const hero = {
  eyebrow: 'Modular rooms for considered living',
  heading: 'A room for the work that matters.',
  body: 'Serein creates compact backyard studios with a quiet architectural character. Choose a proven footprint, then shape the interior around focused work, making or unhurried hosting.',
  primaryCta: 'Compare the studios',
  secondaryCta: 'See how it works',
  note: 'Designed as a room first—not a shed dressed up later.',
}

export const explorer = {
  eyebrow: 'Three proven footprints',
  heading: 'Start with the way you want to use the room.',
}

const focusDetail =
  'A full-height work wall, concealed storage zone and one clear outlook keep the room composed when the working day is not.'

/** Long-copy fixture: Focus detail at twice length for layout resilience. */
export const longCopyFixture = `${focusDetail} ${focusDetail}`

export const studios = [
  {
    id: 'focus',
    name: 'Focus 12',
    label: 'Focused work',
    area: '12 m²',
    dimensions: '3.0 × 4.0 m',
    summary:
      'A compact, single-purpose studio for deep work, consultations or study.',
    detail: focusDetail,
    detailLong: longCopyFixture,
    action: 'Choose Focus 12',
    exterior: 'exterior-focus',
    plan: 'plan-focus',
    interior: 'interior-focus',
  },
  {
    id: 'field',
    name: 'Field 18',
    label: 'Work + make',
    area: '18 m²',
    dimensions: '3.6 × 5.0 m',
    summary:
      'A wider plan for creative practice, paired desks or small client sessions.',
    detail:
      'The central open span can shift between project tables, equipment and conversation without dividing the room into undersized zones.',
    action: 'Choose Field 18',
    exterior: 'exterior-field',
    plan: 'plan-field',
    interior: 'interior-field',
  },
  {
    id: 'hearth',
    name: 'Hearth 24',
    label: 'Host + retreat',
    area: '24 m²',
    dimensions: '4.0 × 6.0 m',
    summary:
      'A generous room for guest overflow, reading, music or work that needs space around it.',
    detail:
      'A service edge keeps storage and utility functions together, leaving the main room calm, adaptable and easy to furnish.',
    action: 'Choose Hearth 24',
    exterior: 'exterior-hearth',
    plan: 'plan-hearth',
    /** Deliberately missing Hearth interior asset */
    interior: null,
  },
]

export const validStudioIds = studios.map((s) => s.id)

export const approach = {
  eyebrow: 'Built from the inside out',
  heading: 'Useful space, quiet materials, no decorative noise.',
  principles: [
    {
      title: 'One clear purpose',
      body: 'Every plan begins with the activity that needs the room. Openings, storage and services support that use before visual gestures are added.',
    },
    {
      title: 'A restrained material set',
      body: 'Durable exterior cladding, warm internal lining and honest junctions create character through proportion and texture rather than applied decoration.',
    },
    {
      title: 'Adaptable over time',
      body: 'Furniture-ready walls and a simple service strategy allow the studio to move from office to workshop, retreat or guest room as the household changes.',
    },
  ],
  longCopy:
    'A small room has no spare space for unresolved decisions. Door swings, glare, storage depth, power locations, acoustic separation and the view from a seated position all compete inside the same compact envelope. Serein treats those constraints as the design brief: each standard footprint establishes a disciplined starting point while leaving enough flexibility for the room to feel personal, useful and calm.',
}

export const process = {
  eyebrow: 'A legible path from idea to room',
  heading: 'Four stages, with the important decisions made early.',
  stages: [
    {
      title: 'Fit check',
      body: 'We confirm intended use, access, broad site constraints and the most suitable footprint.',
    },
    {
      title: 'Studio plan',
      body: 'You select the internal arrangement, material direction and service positions from a controlled set of options.',
    },
    {
      title: 'Site confirmation',
      body: 'The concept is checked against measured site information before production details are finalized.',
    },
    {
      title: 'Delivery plan',
      body: 'You receive a clear summary of scope, responsibilities and the next project steps.',
    },
  ],
  disclosure:
    'This benchmark concept does not represent a real building supplier. Planning, site, engineering and construction requirements would need project-specific professional advice.',
}

export const questions = [
  {
    q: 'Can I use a different footprint?',
    a: 'The three footprints are the starting point for this concept. The enquiry should capture constraints rather than promise custom structural work.',
  },
  {
    q: 'Is the interior fixed?',
    a: 'No. Each model has an organizing idea, but storage, desk and utility zones can respond to the intended use.',
  },
  {
    q: 'What should I prepare before enquiring?',
    a: 'Your preferred model, intended use, postcode, approximate access conditions and any timing constraint are enough for an initial conversation.',
  },
  {
    q: 'Does this page provide a quote?',
    a: 'No. The form records a project enquiry and returns a deterministic confirmation only.',
  },
]

export const closing = {
  eyebrow: 'Make the next room count',
  heading: 'Choose a footprint. Tell us what the room needs to make possible.',
  cta: 'Plan your studio',
}

export const enquirySuccess =
  'Your studio note is ready. Serein would use these details to prepare the first fit-check conversation.'

export const materials = [
  { id: 'clad', label: 'Exterior cladding', asset: 'material-clad' },
  { id: 'lining', label: 'Internal lining', asset: 'material-lining' },
  { id: 'junction', label: 'Honest junction', asset: 'material-junction' },
]

export const intendedUses = [
  'Focused work',
  'Creative practice',
  'Client sessions',
  'Guest overflow',
  'Reading and music',
  'Mixed use',
]
