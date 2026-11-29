document.documentElement.classList.add('js-motion');

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const header = document.querySelector<HTMLElement>('#site-header');
const revealItems = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
const progressBar = document.querySelector<HTMLElement>('#scroll-progress-bar');
const gridBackdrop = document.querySelector<HTMLElement>('.grid-backdrop');
const cursorCompanion = document.querySelector<HTMLElement>('.cursor-companion');
const navLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>('.main-nav a[href^="#"]'));
const sceneSections = Array.from(document.querySelectorAll<HTMLElement>('[data-scene-section]'));
const featuredVisual = document.querySelector<HTMLElement>('.project-visual-featured');
let lastPointerX = -100;
let lastPointerY = -100;
let pointerInsideWindow = false;

const cursorTargetSelector = 'a,button,[data-cursor="project"],[data-cursor="language"],[data-cursor="word"],h1,h2,h3,p';
function hasActiveTextSelection(): boolean {
  const selection = window.getSelection();
  return Boolean(selection && !selection.isCollapsed && selection.rangeCount > 0 && selection.toString().trim());
}

function cursorStateAtPointer(): string {
  const element = document.elementFromPoint(lastPointerX, lastPointerY);
  const target = element?.closest<HTMLElement>(cursorTargetSelector);
  if (!target) return 'default';
  if (target.matches('[data-cursor="project"]')) return 'project';
  if (target.matches('[data-cursor="language"]')) return 'language';
  if (target.matches('[data-cursor="word"]')) return 'word';
  if (target.matches('a')) return 'link';
  if (target.matches('button')) return 'button';
  return 'default';
}

// Reveal each section with its own entrance direction and stagger.
if (reducedMotion || !('IntersectionObserver' in window)) {
  revealItems.forEach((item) => item.classList.add('is-visible'));
  document.querySelectorAll<HTMLElement>('.about-section').forEach((item) => item.classList.add('is-visible'));
} else {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const item = entry.target as HTMLElement;
      item.classList.add('is-visible');
      if (item.classList.contains('about-section')) item.classList.add('is-visible');
      observer.unobserve(item);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -7% 0px' });

  revealItems.forEach((item, index) => {
    item.style.setProperty('--reveal-delay', `${Math.min(index % 3, 2) * 90}ms`);
    revealObserver.observe(item);
  });
  const aboutSection = document.querySelector<HTMLElement>('.about-section');
  if (aboutSection) revealObserver.observe(aboutSection);
}

// Compact the centred name and translucent divided navigation as the visitor scrolls.
function updateHeader(): void {
  header?.classList.toggle('is-scrolled', window.scrollY > 28);
  if (header) {
    const headerRect = header.getBoundingClientRect();
    const lightSurfaces = Array.from(document.querySelectorAll<HTMLElement>('.about-section, .more-projects-panel'));
    const overlapsLightSurface = lightSurfaces.some((section) => {
      const rect = section.getBoundingClientRect();
      return rect.top < headerRect.bottom && rect.bottom > headerRect.top;
    });
    header.classList.toggle('is-over-light', overlapsLightSurface);
  }
}

// The dock follows the section under the pointer; scroll position remains the fallback.
let scrollActiveScene = 'home';
let pointerActiveScene: string | null = null;
const applyActiveScene = (id: string): void => {
  document.body.dataset.scene = id;
  const navScene = id === 'more-projects' ? 'experience' : id;
  navLinks.forEach((link) => {
    const active = link.getAttribute('href') === `#${navScene}` && id !== 'home';
    link.classList.toggle('is-active', active);
    if (active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
};
sceneSections.forEach((section) => {
  section.addEventListener('pointerenter', () => {
    pointerActiveScene = section.dataset.sceneSection ?? null;
    if (pointerActiveScene) applyActiveScene(pointerActiveScene);
  });
  section.addEventListener('pointerleave', (event: PointerEvent) => {
    const nextSection = event.relatedTarget instanceof Element
      ? event.relatedTarget.closest<HTMLElement>('[data-scene-section]')
      : null;
    pointerActiveScene = nextSection?.dataset.sceneSection ?? null;
    applyActiveScene(pointerActiveScene ?? scrollActiveScene);
  });
});
if ('IntersectionObserver' in window) {
  const sceneObserver = new IntersectionObserver((entries) => {
    const current = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (!current) return;
    scrollActiveScene = (current.target as HTMLElement).dataset.sceneSection ?? 'home';
    if (!pointerActiveScene) applyActiveScene(scrollActiveScene);
  }, { threshold: [0.12, 0.28, 0.5], rootMargin: '-20% 0px -52% 0px' });
  sceneSections.forEach((section) => sceneObserver.observe(section));
} else {
  applyActiveScene(scrollActiveScene);
}

// The highlighted word types between the three areas of work.
const wordButton = document.querySelector<HTMLButtonElement>('[data-word-rotator]');
if (wordButton) {
  const words = ['software', 'web apps', 'SaaS'];
  let wordIndex = 0;
  let timer = 0;
  let animationToken = 0;
  let hovered = false;
  let hoverAdvanced = false;

  const typeWord = (nextIndex: number): void => {
    animationToken += 1;
    const token = animationToken;
    const nextWord = words[nextIndex] ?? words[0];
    const currentText = wordButton.textContent ?? '';
    wordButton.classList.add('is-typing');

    const erase = (length: number): void => {
      if (token !== animationToken) return;
      if (length > 0) {
        wordButton.textContent = currentText.slice(0, length - 1);
        window.setTimeout(() => erase(length - 1), 34);
        return;
      }
      write(0);
    };

    const write = (length: number): void => {
      if (token !== animationToken) return;
      if (length <= nextWord.length) {
        wordButton.textContent = nextWord.slice(0, length);
        window.setTimeout(() => write(length + 1), 62);
        return;
      }
      wordIndex = nextIndex;
      wordButton.classList.remove('is-typing');
      wordButton.setAttribute('aria-label', `Building ${nextWord}. Activate to change.`);
    };

    erase(currentText.length);
  };

  const advance = (): void => {
    if (timer) window.clearTimeout(timer);
    typeWord((wordIndex + 1) % words.length);
    scheduleNext();
  };

  const scheduleNext = (): void => {
    if (timer) window.clearTimeout(timer);
    if (reducedMotion || hovered || document.hidden) return;
    timer = window.setTimeout(() => {
      typeWord((wordIndex + 1) % words.length);
      scheduleNext();
    }, 4400);
  };

  if (!reducedMotion) scheduleNext();
  wordButton.addEventListener('pointerenter', () => {
    hovered = true;
    if (timer) window.clearTimeout(timer);
    if (canHover) {
      hoverAdvanced = true;
      advance();
    }
  });
  wordButton.addEventListener('pointerleave', () => {
    hovered = false;
    hoverAdvanced = false;
    scheduleNext();
  });
  wordButton.addEventListener('click', () => {
    hovered = true;
    if (hoverAdvanced) {
      hoverAdvanced = false;
      scheduleNext();
      return;
    }
    advance();
  });
  wordButton.addEventListener('focus', () => {
    if (timer) window.clearTimeout(timer);
  });
  wordButton.addEventListener('blur', () => {
    hovered = false;
    scheduleNext();
  });
  document.addEventListener('visibilitychange', scheduleNext);
}

// A small inverted-glass shape follows behind the pointer and morphs for links and interactive elements.
if (cursorCompanion && canHover && !reducedMotion) {
  let targetX = -100;
  let targetY = -100;
  let currentX = targetX;
  let currentY = targetY;
  let cursorFrame = 0;

  const moveCompanion = (): void => {
    currentX += (targetX - currentX) * 0.2;
    currentY += (targetY - currentY) * 0.2;
    cursorCompanion.style.transform = `translate3d(${currentX - 34}px, ${currentY + 9}px, 0)`;
    if (Math.abs(targetX - currentX) > 0.12 || Math.abs(targetY - currentY) > 0.12) {
      cursorFrame = window.requestAnimationFrame(moveCompanion);
    } else {
      cursorFrame = 0;
    }
  };

  window.addEventListener('pointermove', (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return;
    pointerInsideWindow = true;
    targetX = event.clientX;
    targetY = event.clientY;
    lastPointerX = event.clientX;
    lastPointerY = event.clientY;
    cursorCompanion.dataset.state = cursorStateAtPointer();
    if (hasActiveTextSelection()) cursorCompanion.classList.remove('is-visible');
    else cursorCompanion.classList.add('is-visible');
    if (!cursorFrame) cursorFrame = window.requestAnimationFrame(moveCompanion);
  }, { passive: true });

  window.addEventListener('pointerout', (event: PointerEvent) => {
    if (event.relatedTarget === null) {
      pointerInsideWindow = false;
      cursorCompanion.classList.remove('is-visible');
    }
  });
}

// The project placeholders respond lightly to pointer movement, like soft physical objects.
const tiltItems = Array.from(document.querySelectorAll<HTMLElement>('[data-tilt]'));
if (canHover && !reducedMotion) {
  tiltItems.forEach((item) => {
    item.addEventListener('pointermove', (event: PointerEvent) => {
      const rect = item.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      item.style.setProperty('--tilt-y', `${((x - 0.5) * 5).toFixed(2)}deg`);
      item.style.setProperty('--tilt-x', `${((0.5 - y) * 5).toFixed(2)}deg`);
    });
    item.addEventListener('pointerleave', () => {
      item.style.setProperty('--tilt-x', '0deg');
      item.style.setProperty('--tilt-y', '0deg');
    });
  });
}

// Expand additional project context only when requested.
document.querySelectorAll<HTMLButtonElement>('.detail-toggle').forEach((button) => {
  const targetId = button.getAttribute('aria-controls');
  const panel = targetId ? document.getElementById(targetId) : null;
  if (!(panel instanceof HTMLElement)) return;
  button.addEventListener('click', () => {
    const expanded = button.getAttribute('aria-expanded') === 'true';
    button.setAttribute('aria-expanded', String(!expanded));
    panel.hidden = expanded;
  });
});

// Scroll-linked movement for the grid, header and selected project object.
let framePending = false;
function updateScrollMotion(): void {
  const scrollTop = window.scrollY || document.documentElement.scrollTop;
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollable > 0 ? Math.min(1, Math.max(0, scrollTop / scrollable)) : 0;
  if (progressBar) progressBar.style.width = `${progress * 100}%`;
  if (gridBackdrop && !reducedMotion) gridBackdrop.style.setProperty('--grid-y', `${(scrollTop * 0.035).toFixed(1)}px`);

  if (featuredVisual && !reducedMotion) {
    const rect = featuredVisual.getBoundingClientRect();
    const centre = rect.top + rect.height / 2;
    const distance = (window.innerHeight / 2 - centre) / Math.max(window.innerHeight, 1);
    const offset = Math.max(-13, Math.min(13, distance * 20));
    featuredVisual.style.setProperty('--scroll-y', `${offset.toFixed(2)}px`);
  }
  framePending = false;
}
function onScroll(): void {
  updateHeader();
  if (framePending) return;
  framePending = true;
  window.requestAnimationFrame(updateScrollMotion);
}
window.addEventListener('scroll', onScroll, { passive: true });
window.addEventListener('resize', updateScrollMotion, { passive: true });
updateHeader();
updateScrollMotion();


// A different sparkle follows the selected text, sitting just below the selection.
const selectionCompanion = document.querySelector<HTMLElement>('.selection-companion');
if (selectionCompanion) {
  let selectionFrame = 0;
  const updateSelectionCompanion = (): void => {
    const selection = window.getSelection();
    const selectedText = selection?.toString() ?? '';
    const hasTextSelection = Boolean(selection && !selection.isCollapsed && selection.rangeCount > 0 && selectedText.trim());
    if (hasTextSelection) cursorCompanion?.classList.remove('is-visible');
    else if (pointerInsideWindow && lastPointerX >= 0 && lastPointerY >= 0 && canHover && !reducedMotion) cursorCompanion?.classList.add('is-visible');
    if (!selection || !hasTextSelection || selection.rangeCount === 0) {
      selectionCompanion.classList.remove('is-visible');
      return;
    }

    // The glass sparkle gains contour vertices as the selected text gets longer.
    const characterCount = Array.from(selectedText).length;
    const spikeCount = Math.min(30, 4 + Math.floor(Math.max(0, characterCount - 1) / 8));
    const makeStarPath = (scale: number): string => {
      const center = 24;
      const points: Array<{ x: number; y: number }> = [];
      const vertexCount = spikeCount * 2;
      for (let index = 0; index < vertexCount; index += 1) {
        const angle = -Math.PI / 2 + (index * Math.PI / spikeCount);
        const outer = index % 2 === 0;
        const contour = Math.sin((index + 1) * 1.73 + characterCount * 0.035);
        const radius = (outer ? 19.2 + contour * 0.9 : 13.1 + contour * 0.55) * scale;
        points.push({ x: center + Math.cos(angle) * radius, y: center + Math.sin(angle) * radius });
      }
      const midpoint = (a: { x: number; y: number }, b: { x: number; y: number }) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
      const first = midpoint(points[points.length - 1], points[0]);
      let path = `M${first.x.toFixed(2)} ${first.y.toFixed(2)}`;
      points.forEach((point, index) => {
        const next = points[(index + 1) % points.length];
        const end = midpoint(point, next);
        path += ` Q${point.x.toFixed(2)} ${point.y.toFixed(2)} ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
      });
      return `${path} Z`;
    };
    selectionCompanion.querySelector('.selection-star-fill')?.setAttribute('d', makeStarPath(1));
    selectionCompanion.querySelector('.selection-star-core')?.setAttribute('d', makeStarPath(0.64));
    selectionCompanion.dataset.vertices = String(spikeCount * 2);

    const rect = selection.getRangeAt(0).getBoundingClientRect();
    if (!rect.width || !rect.height || rect.bottom < 0 || rect.top > window.innerHeight) {
      selectionCompanion.classList.remove('is-visible');
      return;
    }

    const x = Math.max(4, Math.min(window.innerWidth - 46, rect.left - 29));
    const y = Math.max(4, Math.min(window.innerHeight - 46, rect.bottom - 2));
    selectionCompanion.style.setProperty('--selection-x', `${x.toFixed(1)}px`);
    selectionCompanion.style.setProperty('--selection-y', `${y.toFixed(1)}px`);
    selectionCompanion.classList.add('is-visible');
  };

  const scheduleSelectionUpdate = (): void => {
    if (selectionFrame) window.cancelAnimationFrame(selectionFrame);
    selectionFrame = window.requestAnimationFrame(() => {
      selectionFrame = 0;
      updateSelectionCompanion();
    });
  };

  document.addEventListener('selectionchange', scheduleSelectionUpdate);
  window.addEventListener('scroll', scheduleSelectionUpdate, { passive: true });
  window.addEventListener('resize', scheduleSelectionUpdate, { passive: true });
}


// Keep the GitHub mark still; only the trailing paper-plane launches on activation.
const sourceLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-source-link]'));
sourceLinks.forEach((link) => {
  let launchTimer = 0;
  link.addEventListener('click', () => {
    link.classList.remove('is-launching');
    void link.offsetWidth;
    link.classList.add('is-launching');
    window.clearTimeout(launchTimer);
    launchTimer = window.setTimeout(() => link.classList.remove('is-launching'), 520);
  });
});