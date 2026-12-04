// Single source of truth for site content defaults and placements.
// Imports only constants.js (itself import-free), so Node can load it without
// external dependencies (scripts/build-site-content-seed.mjs).

import { ORG_NAME, ORG_CONTACT_NAME, ORG_CONTACT_EMAIL, HOME_RESOURCES_FOLDER } from './constants.js';
//
// Each entry carries:
//   text      - default value used when the SP list row is absent or blank
//   placement - human-readable location shown in the Homepage editor
//   label     - short editor-facing label for the field
//   kind      - 'text' | 'multiline' | 'image' | 'email' | 'url'
//   group     - logical section in the Homepage editor UI
//   folder    - image kind only: Site Assets subfolder holding the file
//               (defaults to HOME_MEDIA_FOLDER when absent)
//
// The seed generator (scripts/build-site-content-seed.mjs) only reads
// `text` and `placement`; the extra fields are ignored there.
// The runtime loader (utils/siteContent.js) only reads `text` for fallbacks
// and uses the key to validate lookups; it also ignores the extra fields.

export const SITE_CONTENT_LIST = 'SiteContent';

export const SITE_CONTENT = {
  // -------------------------------------------------------------------------
  // Banner band (full-width image under the navbar, before the hero)
  // -------------------------------------------------------------------------
  'home.banner.image': {
    text: '',
    placement: 'Home page > Top banner > Image file name in Site Assets/media (leaving blank hides the banner)',
    label: 'Banner image file',
    kind: 'image',
    group: 'Banner',
  },
  'home.banner.alt': {
    text: '',
    placement: 'Home page > Top banner > Image alt text (for accessibility)',
    label: 'Banner alt text',
    kind: 'text',
    group: 'Banner',
  },
  'home.banner.link': {
    text: '',
    placement: 'Home page > Top banner > Destination URL when the banner is clicked (leaving blank makes it non-clickable)',
    label: 'Banner link URL',
    kind: 'url',
    group: 'Banner',
  },
  // -------------------------------------------------------------------------
  // Hero band
  // -------------------------------------------------------------------------
  'home.hero.title': {
    text: 'Our people give their time to causes that matter',
    placement: 'Home page > Hero > Headline',
    label: 'Hero headline',
    kind: 'text',
    group: 'Hero',
  },
  'home.hero.subtitle': {
    text: 'Explore our volunteering program and join missions that create real change in communities.',
    placement: 'Home page > Hero > Text under the headline',
    label: 'Hero subtext',
    kind: 'multiline',
    group: 'Hero',
  },
  'home.hero.image': {
    text: '',
    placement: 'Home page > Hero > Image file name in Site Assets/media (leaving blank shows the default placeholder)',
    label: 'Hero image file',
    kind: 'image',
    group: 'Hero',
  },
  // -------------------------------------------------------------------------
  // About box (intro band) -- single heading + body block
  // -------------------------------------------------------------------------
  'home.about.title': {
    text: 'Give your time where it matters',
    placement: 'Home page > About the platform > Heading',
    label: 'About heading',
    kind: 'text',
    group: 'About box',
  },
  'home.about.body': {
    text: 'This platform brings our people together with volunteering missions run by partner organisations across the communities we serve. Browse open missions, find a cause that matches your skills and your schedule, and lend your time where it makes a real difference.\n\nEvery mission explains what you will do, the skills involved, the time commitment, and how to take part. New opportunities are added regularly, so check back often or use the catalog to find the ones that fit you.',
    placement: 'Home page > About the platform > Body text (leave a blank line between paragraphs)',
    label: 'About body',
    kind: 'multiline',
    group: 'About box',
  },
  'home.about.image': {
    text: '',
    placement: 'Home page > About the platform > Image file name in Site Assets/media (leaving blank shows the default placeholder)',
    label: 'About image file',
    kind: 'image',
    group: 'About box',
  },
  // -------------------------------------------------------------------------
  // Volunteering box (intro band, below the about box)
  // -------------------------------------------------------------------------
  'home.volunteering.title': {
    text: 'What is Volunteering?',
    placement: 'Home page > Box below About the platform > Heading',
    label: 'Volunteering heading',
    kind: 'text',
    group: 'Volunteering box',
  },
  'home.volunteering.body': {
    text: `${ORG_NAME} wants to do its part and contribute to the 1M2H goal with 20.000 Volunteering Hours, in 2026! Volunteering is the bridge between our corporate values and real-world change.`,
    placement: 'Home page > Box below About the platform > Body text (leave a blank line between paragraphs)',
    label: 'Volunteering body',
    kind: 'multiline',
    group: 'Volunteering box',
  },
  // -------------------------------------------------------------------------
  // Resources (intro band aside): two links and a pop-up image, listed
  // above the documents found in the resources folder
  // -------------------------------------------------------------------------
  'home.resources.procedures.label': {
    text: 'What to Know Before Volunteering',
    placement: 'Home page > Resources > First item (volunteering procedures link) > Text',
    label: 'Procedures link text',
    kind: 'text',
    group: 'Resources',
  },
  'home.resources.procedures.url': {
    text: '',
    placement: 'Home page > Resources > First item > Volunteering procedures URL, opens in a new tab (leaving blank hides the item)',
    label: 'Procedures link URL',
    kind: 'url',
    group: 'Resources',
  },
  'home.resources.start.label': {
    text: 'Find out how to start Volunteering',
    placement: 'Home page > Resources > Second item (opens a pop-up with an image) > Text',
    label: 'Getting started text',
    kind: 'text',
    group: 'Resources',
  },
  'home.resources.start.image': {
    text: '',
    placement: 'Home page > Resources > Second item > Image shown in the pop-up, stored in Site Assets/public/homepage/resources and left out of the document list (leaving blank hides the item)',
    label: 'Getting started image',
    kind: 'image',
    folder: HOME_RESOURCES_FOLDER,
    group: 'Resources',
  },
  'home.resources.newsletter.label': {
    text: 'Volunteering newsletter',
    placement: 'Home page > Resources > Third item (newsletter link) > Text',
    label: 'Newsletter link text',
    kind: 'text',
    group: 'Resources',
  },
  'home.resources.newsletter.url': {
    text: '',
    placement: 'Home page > Resources > Third item > Newsletter URL, opens in a new tab (leaving blank hides the item)',
    label: 'Newsletter link URL',
    kind: 'url',
    group: 'Resources',
  },
  // -------------------------------------------------------------------------
  // Impact figures band
  // -------------------------------------------------------------------------
  'home.figures.title': {
    text: 'Volunteering at a glance',
    placement: 'Home page > Impact in figures > Heading',
    label: 'Figures heading',
    kind: 'text',
    group: 'Impact figures',
  },
  'home.figures.lead': {
    text: 'These numbers reflect the collective effort of our people and the organisations we partner with. They grow as new missions open and more colleagues choose to take part.',
    placement: 'Home page > Impact in figures > Text under the heading',
    label: 'Figures lead text',
    kind: 'multiline',
    group: 'Impact figures',
  },
  // -------------------------------------------------------------------------
  // Footer -- contact box
  // -------------------------------------------------------------------------
  'footer.contact.title': {
    text: "You've explored the Portal but still have questions?",
    placement: 'Footer > Contact box > Title (bold)',
    label: 'Contact box title',
    kind: 'text',
    group: 'Footer contact',
  },
  'footer.contact.text': {
    text: 'Contact us.',
    placement: 'Footer > Contact box > Text shown before the contact email link, on the same line',
    label: 'Contact box body',
    kind: 'text',
    group: 'Footer contact',
  },
  'footer.contact.email': {
    text: ORG_CONTACT_EMAIL,
    placement: 'Footer > Contact box > Contact email address (where the contact link sends the email)',
    label: 'Contact email',
    kind: 'email',
    group: 'Footer contact',
  },
  'footer.contact.linkText': {
    text: ORG_CONTACT_NAME,
    placement: 'Footer > Contact box > Text of the contact email link',
    label: 'Contact link text',
    kind: 'text',
    group: 'Footer contact',
  },
  // -------------------------------------------------------------------------
  // Footer -- program sign-off
  // -------------------------------------------------------------------------
  'footer.program.image': {
    text: '',
    placement: 'Footer > Program sign-off > Image file name inside Site Assets/media (upload the image first; leaving blank shows the program text instead)',
    label: 'Program image file',
    kind: 'image',
    group: 'Footer program',
  },
  'footer.program.text': {
    text: 'Volunteering Portal',
    placement: 'Footer > Program sign-off > Text shown when no program image is uploaded',
    label: 'Program text',
    kind: 'text',
    group: 'Footer program',
  },
};
