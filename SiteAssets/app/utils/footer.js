import {
  Container,
  Text,
  Image,
  LinkButton,
} from '../libs/nofbiz/nofbiz.base.js';
import { loadSiteContent, siteContentImageUrl } from './siteContent.js';

// Module-level memoised promise -- resolved at most once per page lifetime.
// loadSiteContent never rejects (falls back to defaults on SP failure),
// so no .catch() wrapper is needed.
let _contentPromise = null;

function _getFooterContent() {
  if (!_contentPromise) {
    _contentPromise = loadSiteContent('footer.');
  }
  return _contentPromise;
}

/**
 * Builds the page footer synchronously and fills its content asynchronously.
 * Returns the Container immediately so route rendering is not delayed.
 * Content arrives once the SiteContent list responds (or falls back to defaults).
 *
 * @returns {Container} Footer element (initially empty; filled asynchronously).
 */
export function buildFooter() {
  const footer = new Container([], { as: 'footer', class: 'page-footer' });
  _fillFooter(footer);
  return footer;
}

async function _fillFooter(footer) {
  try {
    const t = await _getFooterContent();

    // --- Contact box ---

    const emailRaw = t.raw('footer.contact.email').trim();
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailRaw);
    const bodyText = t.raw('footer.contact.text').trim();

    // Body line: "<text> <email link>" on one line, wrapping on narrow screens.
    const bodyLine = [];
    if (bodyText) {
      bodyLine.push(new Text(t('footer.contact.text'), { type: 'span' }));
    }
    if (isEmail) {
      bodyLine.push(
        new LinkButton(t('footer.contact.linkText') || t('footer.contact.email'), `mailto:${emailRaw}`, {
          class: 'footer-contact__email',
        }),
      );
    }

    const contactChildren = [
      new Text(t('footer.contact.title'), { type: 'h3', class: 'footer-contact__title' }),
    ];
    if (bodyLine.length > 0) {
      contactChildren.push(new Container(bodyLine, { class: 'footer-contact__body' }));
    }

    // Same box as the homepage figures card: a .surface spanning the shell.
    const contactBand = new Container(
      [
        new Container(
          [new Container(contactChildren, { class: 'footer-contact surface' })],
          { class: 'shell' },
        ),
      ],
      { class: 'footer-contact-band' },
    );

    // --- Program sign-off band ---

    // Program image when configured and resolvable, else the program text.
    const imageSrc = await siteContentImageUrl(t, 'footer.program.image');
    const programInner = imageSrc
      ? new Image(imageSrc, { class: 'footer-program__image', alt: t('footer.program.text') })
      : new Text(t('footer.program.text'), { type: 'span', class: 'footer-program__text' });

    const programBand = new Container(
      [
        new Container(
          [programInner],
          { class: 'shell footer-program__inner' },
        ),
      ],
      { class: 'footer-program' },
    );

    // Set children unconditionally:
    // - Not yet rendered: .children stores them in _children; render() uses them on first paint.
    // - Already rendered (isAlive): .children triggers _refresh() and updates the DOM.
    // - Rendered then removed: _refresh() on a detached node is a no-op; no harm done.
    // Guarding with isAlive was wrong because on 2nd+ navigation the memoised promise is
    // already settled, so _fillFooter resumes before the Router has called render() on the
    // new footer component -- isAlive is false and the update would be skipped forever.
    footer.children = [contactBand, programBand];
  } catch (err) {
    console.error('[footer] _fillFooter failed', err);
  }
}
