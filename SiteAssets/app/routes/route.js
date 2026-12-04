import {
  Text,
  Container,
  Image,
  LinkButton,
  Button,
  Dialog,
  Toast,
  Router,
  CurrentUser,
  defineRoute,
  escapeHtml,
  resolvePath,
} from '../libs/nofbiz/nofbiz.base.js';
import { makeFigure } from '../utils/figures.js';
import { pageShell, setPageTitle } from '../utils/layout.js';
import { loadSiteContent, toParagraphs, siteContentImageUrl } from '../utils/siteContent.js';
import { SITE_ASSETS_LIBRARY_TITLE, HOME_RESOURCES_FOLDER } from '../utils/constants.js';
import { listFolderFiles } from '../utils/documents.js';
import { loadPlatformKPIs } from '../utils/kpis.js';
import { getMissionStatus, isMissionHidden, MISSION_STATUSES, statusBadge } from '../utils/status.js';
import { missionDisplayTitle, formatMissionDates, missionImageUrl, sortMissions, visibleMissions, MISSION_IMAGE_PLACEHOLDER } from '../utils/missions.js';
import { FallbackImage } from '../utils/fallbackImage.js';

export default defineRoute(async (config) => {
  setPageTitle(config, 'Home');

  // Phase 1: start all independent fetches in parallel.
  const contentPromise = loadSiteContent('home.');
  const resourcesPromise = listFolderFiles(SITE_ASSETS_LIBRARY_TITLE, HOME_RESOURCES_FOLDER)
    .catch((err) => { console.error('[home] resources fetch failed', err); return null; });
  const kpiDataPromise = loadPlatformKPIs()
    .catch((err) => { console.error('[home] loadPlatformKPIs failed', err); return null; });

  const [t, kpiData, resourceFiles] = await Promise.all([
    contentPromise,
    kpiDataPromise,
    resourcesPromise,
  ]);

  const user = new CurrentUser();

  // Phase 2: resolve image file URLs now that we have content keys.
  const ABOUT_PLACEHOLDER = resolvePath('@/media/about-placeholder.svg');

  // Each is null when its key is blank or unresolvable. Hero and banner then
  // stay hidden; the about image falls back to its placeholder.
  const [heroImageSrc, bannerImageSrc, aboutImageSrc, startImageSrc] = await Promise.all(
    ['home.hero.image', 'home.banner.image', 'home.about.image', 'home.resources.start.image']
      .map((key) => siteContentImageUrl(t, key)),
  );

  // ---------------------------------------------------------------------------
  // Banner band (full-width, hidden when no image is set)
  // ---------------------------------------------------------------------------

  let bannerBand = null;
  if (bannerImageSrc) {
    const bannerImg = new Image(bannerImageSrc, {
      class: 'banner__image',
      alt: t.raw('home.banner.alt') || '',
    });

    const bannerLink = t.raw('home.banner.link').trim();
    const bannerContent = bannerLink
      ? new Container([bannerImg], {
          class: 'banner__link',
          onClickHandler: () => window.open(bannerLink, '_blank', 'noopener'),
        })
      : bannerImg;

    bannerBand = new Container([bannerContent], { class: 'banner' });
  }

  // ---------------------------------------------------------------------------
  // Hero band
  // ---------------------------------------------------------------------------

  // Two-column layout only when hero image is configured; otherwise text-only.
  const heroShellChildren = [
    new Container(
      [
        new Text(t('home.hero.title'), { type: 'h1', class: 'hero__title' }),
        new Text(t('home.hero.subtitle'), { type: 'p', class: 'hero__sub' }),
        new LinkButton('Browse missions', 'missions', { variant: 'primary' }),
      ],
      { class: 'hero__inner' },
    ),
  ];
  if (heroImageSrc) {
    heroShellChildren.push(new Image(heroImageSrc, { class: 'hero__image', alt: '' }));
  }

  const hero = new Container(
    [new Container(heroShellChildren, { class: 'shell' })],
    { class: heroImageSrc ? 'hero hero--has-image' : 'hero' },
  );

  // ---------------------------------------------------------------------------
  // Carousel band -- always 5-slot CSS crossfade, backfilled from all missions
  // ---------------------------------------------------------------------------

  const CAROUSEL_SLOTS = 5;

  // Step 1: highlighted, visible, non-cancelled missions sorted by HighlightOrder then StartDate.
  const highlightedMissions = kpiData
    ? kpiData.missions
        .filter((m) =>
          m.Highlighted === true &&
          !isMissionHidden(m) &&
          getMissionStatus(m) !== MISSION_STATUSES.CANCELLED,
        )
        .sort((a, b) => {
          const oA = parseInt(String(a.HighlightOrder || ''), 10) || 0;
          const oB = parseInt(String(b.HighlightOrder || ''), 10) || 0;
          if (oA !== oB) return oA - oB;
          const dA = a.StartDate ? String(a.StartDate).trim() : '';
          const dB = b.StartDate ? String(b.StartDate).trim() : '';
          if (!dA && !dB) return 0;
          if (!dA) return 1;
          if (!dB) return -1;
          return dA < dB ? -1 : dA > dB ? 1 : 0;
        })
        .slice(0, CAROUSEL_SLOTS)
    : [];

  // Step 2: backfill with remaining visible, non-cancelled missions.
  let pickedMissions = highlightedMissions;
  if (kpiData && pickedMissions.length < CAROUSEL_SLOTS) {
    const pickedIds = new Set(highlightedMissions.map((m) => m.Id ?? m.ID));
    const remaining = sortMissions(
      visibleMissions(kpiData.missions).filter(
        (m) =>
          !pickedIds.has(m.Id ?? m.ID) &&
          getMissionStatus(m) !== MISSION_STATUSES.CANCELLED,
      ),
    );
    pickedMissions = [
      ...highlightedMissions,
      ...remaining.slice(0, CAROUSEL_SLOTS - highlightedMissions.length),
    ];
  }

  // Step 3: cyclically repeat to reach CAROUSEL_SLOTS when fewer are available.
  if (pickedMissions.length > 0 && pickedMissions.length < CAROUSEL_SLOTS) {
    const expanded = [];
    for (let i = 0; i < CAROUSEL_SLOTS; i++) {
      expanded.push(pickedMissions[i % pickedMissions.length]);
    }
    pickedMissions = expanded;
  }

  // Step 4: resolve image URLs only once per unique mission.
  let carouselBand = null;

  if (pickedMissions.length > 0) {
    const uniqueMissions = [...new Map(pickedMissions.map((m) => [m.Id ?? m.ID, m])).values()];
    const uniqueImageUrls = await Promise.all(uniqueMissions.map((m) => missionImageUrl(m)));
    const imageUrlMap = new Map(uniqueMissions.map((m, i) => [m.Id ?? m.ID, uniqueImageUrls[i]]));

    const carouselItems = pickedMissions.map((m) => ({
      src: imageUrlMap.get(m.Id ?? m.ID),
      title: escapeHtml(missionDisplayTitle(m)),
      description: escapeHtml(
        [m.OrganizationName, formatMissionDates(m)].filter(Boolean).join(' - '),
      ),
      status: getMissionStatus(m),
      missionId: m.Id ?? m.ID,
    }));

    // Build a single carousel layer (overlay + image) for a given item.
    const buildLayer = (item) =>
      new Container(
        [
          new FallbackImage(item.src, { class: 'carousel-layer__img', alt: item.title }, MISSION_IMAGE_PLACEHOLDER),
          new Container(
            [
              new Text(item.title, { type: 'span', class: 'carousel-layer__title' }),
              new Container(
                [
                  new Text(item.description, { type: 'p', class: 'carousel-layer__desc' }),
                  statusBadge(item.status),
                ],
                { class: 'carousel-layer__meta' },
              ),
            ],
            { class: 'carousel-layer__overlay' },
          ),
        ],
        {
          class: 'carousel-layer',
          onClickHandler: () => Router.navigateTo('missions/detail', { query: { id: item.missionId } }),
        },
      );

    // Build one slot: 5 stacked layers with nth-child-driven delays.
    // Slot k: layer i shows carouselItems[(i + k) % CAROUSEL_SLOTS].
    const buildCSSSlot = (k, isBig) =>
      new Container(
        carouselItems.map((_, i) => buildLayer(carouselItems[(i + k) % CAROUSEL_SLOTS])),
        { class: isBig ? 'carousel-slot carousel-slot--big' : 'carousel-slot' },
      );

    const grid = new Container(
      [
        buildCSSSlot(0, true),
        buildCSSSlot(1, false),
        buildCSSSlot(2, false),
        buildCSSSlot(3, false),
        buildCSSSlot(4, false),
      ],
      { class: 'carousel-grid' },
    );

    carouselBand = new Container(
      [new Container([grid], { class: 'shell' })],
      { class: 'carousel' },
    );
  }

  // ---------------------------------------------------------------------------
  // Resource helpers
  // ---------------------------------------------------------------------------

  const formatBytes = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return Math.round(bytes / 1024) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const nameWithoutExt = (name) => {
    const dot = name.lastIndexOf('.');
    return dot > 0 ? name.slice(0, dot) : name;
  };

  // One clickable resource row: icon, title (already escaped) and a short note.
  // icon: 'file' (documents), 'link' (external links) or 'image' (pop-up).
  const buildResourceCard = ({ title, note, icon, onClick }) => new Container(
    [
      new Container([], { class: `resource-card__icon resource-card__icon--${icon}` }),
      new Container(
        [
          new Text(title, { type: 'span', class: 'resource-card__title' }),
          new Text(note, { type: 'span', class: 'resource-card__note' }),
        ],
        { class: 'resource-card__text' },
      ),
    ],
    { class: 'resource-card surface', onClickHandler: onClick },
  );

  const openInNewTab = (url) => () => window.open(url, '_blank', 'noopener');

  // Configured external link; null (item hidden) while its URL is blank.
  const linkResource = (labelKey, urlKey) => {
    const url = t.raw(urlKey).trim();
    return url
      ? buildResourceCard({ title: t(labelKey), note: 'Link', icon: 'link', onClick: openInNewTab(url) })
      : null;
  };

  // "How to start" pop-up showing the configured image from the resources
  // folder. Created and mounted on first open: a standalone Dialog needs a
  // containerSelector and a lazy mount, or it never reaches the DOM.
  let startDialog = null;
  const openStartDialog = () => {
    if (!startDialog) {
      // The image goes in after the first mount: the framework Image looks up
      // its <img> when rendered, which fails (and warns) while the Dialog is
      // still detached.
      const startBody = new Container([], { class: 'start-guide' });
      startDialog = new Dialog({
        containerSelector: '#root',
        class: 'start-guide-dialog',
        title: t('home.resources.start.label'),
        content: startBody,
        footer: new Container(
          [new Button('Close', { variant: 'secondary', onClickHandler: () => startDialog.close() })],
          { class: 'manage-dialog-footer' },
        ),
        variant: 'info',
      });
      startDialog.render();
      startBody.children = [
        new Image(startImageSrc, { class: 'start-guide__image', alt: t('home.resources.start.label') }),
      ];
    }
    if (!startDialog.isAlive) startDialog.render();
    startDialog.open();
  };
  config.onCleanup(() => startDialog?.remove());

  // Documents: every file in the resources folder except the pop-up image.
  const startFileName = t.raw('home.resources.start.image').trim().toLowerCase();
  const documentFiles = (resourceFiles || []).filter((f) => f.name.toLowerCase() !== startFileName);

  const resourceListItems = [
    linkResource('home.resources.procedures.label', 'home.resources.procedures.url'),
    startImageSrc
      ? buildResourceCard({ title: t('home.resources.start.label'), note: 'Image', icon: 'image', onClick: openStartDialog })
      : null,
    linkResource('home.resources.newsletter.label', 'home.resources.newsletter.url'),
    ...documentFiles.map((f) => buildResourceCard({
      title: escapeHtml(nameWithoutExt(f.name)),
      note: f.ext.toUpperCase() + (f.size ? ', ' + formatBytes(f.size) : ''),
      icon: 'file',
      onClick: openInNewTab(f.url),
    })),
  ].filter(Boolean);

  if (resourceFiles === null) {
    resourceListItems.push(new Text('Documents are unavailable right now.', { type: 'p', class: 'intro__body' }));
  } else if (resourceListItems.length === 0) {
    resourceListItems.push(new Text('No resources available yet.', { type: 'p', class: 'intro__body' }));
  }

  // ---------------------------------------------------------------------------
  // Intro band -- about box + resources aside
  // ---------------------------------------------------------------------------

  const aboutImage = new FallbackImage(aboutImageSrc, { class: 'intro__about-image', alt: '' }, ABOUT_PLACEHOLDER);

  // Card with a heading and paragraphs from SiteContent (plus optional extras).
  const textCard = (titleKey, bodyKey, extras = []) => new Container(
    [
      new Text(t(titleKey), { type: 'h2', class: 'section-title' }),
      ...toParagraphs(t(bodyKey)).map((p) => new Text(p, { type: 'p', class: 'intro__body' })),
      ...extras,
    ],
    { class: 'intro__main surface' },
  );

  const introBand = new Container(
    [
      new Container(
        [
          // Left column: about box with the volunteering box right below it.
          new Container(
            [
              textCard('home.about.title', 'home.about.body', [aboutImage]),
              textCard('home.volunteering.title', 'home.volunteering.body'),
            ],
            { class: 'intro__stack' },
          ),
          new Container(
            [
              new Text('Resources', { type: 'h3', class: 'intro__aside-title' }),
              new Container(resourceListItems, { class: 'intro__aside-list' }),
            ],
            { class: 'intro__aside' },
          ),
        ],
        { class: 'intro__grid shell' },
      ),
    ],
    { class: 'intro' },
  );

  // ---------------------------------------------------------------------------
  // Figures band -- impact KPIs (4 across, 2x2 on mobile)
  // ---------------------------------------------------------------------------

  let figuresBand = null;
  if (kpiData) {
    const { hours, volunteers, missions: missionCount, organizations } = kpiData.kpis;


    const figuresGrid = new Container(
      [
        makeFigure(hours, 'Volunteering hours'),
        makeFigure(volunteers, 'Volunteers'),
        makeFigure(missionCount, 'Missions'),
        makeFigure(organizations, 'Organizations'),
      ],
      { class: 'figures__grid' },
    );

    const figuresIntro = new Container(
      [
        new Text(t('home.figures.title'), { type: 'h2', class: 'section-title' }),
        new Text(t('home.figures.lead'), { type: 'p', class: 'figures__lead' }),
      ],
      { class: 'figures__intro' },
    );

    figuresBand = new Container(
      [
        new Container(
          [
            new Container([figuresIntro, figuresGrid], { class: 'figures__grid-wrap surface' }),
          ],
          { class: 'shell' },
        ),
      ],
      { class: 'figures' },
    );
  } else {
    console.error('[home] KPI data unavailable; figures band hidden');
    Toast.error('Could not load platform statistics.');
  }

  // ---------------------------------------------------------------------------
  // Assemble bands
  // ---------------------------------------------------------------------------

  const bands = [];
  if (bannerBand) bands.push(bannerBand);
  bands.push(hero);
  if (carouselBand) bands.push(carouselBand);
  bands.push(introBand);
  if (figuresBand) bands.push(figuresBand);

  return pageShell(user, '', bands);
});
