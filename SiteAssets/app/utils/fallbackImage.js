// ---------------------------------------------------------------------------
// fallbackImage.js
//
// Image that switches to a fallback source when its own source fails to load,
// e.g. a mission image whose file is missing from the Site Assets media
// folder. The framework Image only logs the failure and stays transparent,
// which leaves an empty box in cards, the carousel and thumbnails.
// ---------------------------------------------------------------------------

import { Image as FrameworkImage } from '../libs/nofbiz/nofbiz.base.js';

// The framework derives each component's BEM class from its class name
// (new.target.name), so the class keeps the internal name "Image": it renders
// as nofbiz__image and every image wrapper style still applies.
export const FallbackImage = class Image extends FrameworkImage {
  /**
   * @param {string|null|undefined} src - Image URL; falsy uses the fallback directly.
   * @param {object} props - Image props (class, alt, onLoad).
   * @param {string} fallbackSrc - Shown when `src` is empty or fails to load.
   */
  constructor(src, props, fallbackSrc) {
    super(src || fallbackSrc, props);
    this._fallbackSrc = fallbackSrc;
  }

  render(shouldRenderChildren) {
    super.render(shouldRenderChildren);
    // Escape hatch: the framework Image exposes no error hook, so listen on
    // the inner <img> it renders. The error event fires asynchronously, after
    // this handler is attached. one() stops a failing fallback from looping.
    const $img = this.instance?.find('img');
    if (!$img?.length || !this._fallbackSrc) return;
    $img.one('error', () => {
      if ($img.attr('src') === this._fallbackSrc) return;
      console.warn('[FallbackImage] image failed to load, showing the fallback', {
        src: $img.attr('src'),
        fallback: this._fallbackSrc,
      });
      $img.attr('src', this._fallbackSrc);
    });
  }
};
