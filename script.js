(() => {
  "use strict";

  const root = document.documentElement;
  const body = document.body;
  const themeToggle = document.querySelector(".theme-toggle");
  const themeLabel = document.querySelector(".theme-label");
  const navToggle = document.querySelector(".nav-toggle");
  const navLinks = document.querySelector(".nav-links");
  const header = document.querySelector(".site-header");
  const progress = document.querySelector(".scroll-progress span");
  const backToTop = document.querySelector(".back-to-top");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const savedTheme = localStorage.getItem("portfolio-theme");
  const preferredTheme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  setTheme(savedTheme || preferredTheme);

  function setTheme(theme) {
    root.dataset.theme = theme;
    if (themeLabel) themeLabel.textContent = theme === "dark" ? "Dark" : "Light";
    if (themeToggle) {
      themeToggle.setAttribute("aria-label", `Switch to ${theme === "dark" ? "light" : "dark"} mode`);
    }
  }

  themeToggle?.addEventListener("click", () => {
    const nextTheme = root.dataset.theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    localStorage.setItem("portfolio-theme", nextTheme);
  });

  navToggle?.addEventListener("click", () => {
    const open = navToggle.getAttribute("aria-expanded") !== "true";
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    navLinks.classList.toggle("open", open);
    body.classList.toggle("menu-open", open);
  });

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", () => {
      navToggle?.setAttribute("aria-expanded", "false");
      navToggle?.setAttribute("aria-label", "Open navigation");
      navLinks?.classList.remove("open");
      body.classList.remove("menu-open");
    });
  });

  const revealItems = document.querySelectorAll(".reveal");
  if (reduceMotion.matches || !("IntersectionObserver" in window)) {
    revealItems.forEach((item) => item.classList.add("visible"));
  } else {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    revealItems.forEach((item) => revealObserver.observe(item));
  }

  const skillsGrid = document.querySelector(".skills-grid");
  const skillCards = [...document.querySelectorAll(".skill-card")];
  const skillsRoute = skillsGrid?.querySelector(".skills-route");
  const svgNamespace = "http://www.w3.org/2000/svg";
  let skillRouteMasks = [];

  function buildSkillsRoute() {
    if (!skillsGrid || !skillsRoute || skillCards.length < 2) return;

    skillRouteMasks = [];
    const width = Math.max(1, skillsGrid.clientWidth);
    const height = Math.max(1, skillsGrid.scrollHeight);
    skillsRoute.setAttribute("viewBox", `0 0 ${width} ${height}`);
    skillsRoute.setAttribute("width", String(width));
    skillsRoute.setAttribute("height", String(height));

    const definitions = document.createElementNS(svgNamespace, "defs");
    const segments = [];

    skillCards.slice(0, -1).forEach((card, index) => {
      const nextCard = skillCards[index + 1];
      const cardBounds = {
        left: card.offsetLeft,
        top: card.offsetTop,
        right: card.offsetLeft + card.offsetWidth,
        bottom: card.offsetTop + card.offsetHeight,
        width: card.offsetWidth
      };
      const nextBounds = {
        left: nextCard.offsetLeft,
        top: nextCard.offsetTop,
        right: nextCard.offsetLeft + nextCard.offsetWidth,
        bottom: nextCard.offsetTop + nextCard.offsetHeight,
        width: nextCard.offsetWidth
      };
      const cardCenterX = cardBounds.left + cardBounds.width / 2;
      const nextCenterX = nextBounds.left + nextBounds.width / 2;
      const isVertical = Math.abs(nextCenterX - cardCenterX) < 24;
      const movesRight = nextCenterX > cardCenterX;
      const startX = isVertical
        ? cardCenterX
        : (movesRight ? cardBounds.right : cardBounds.left);
      const startY = cardBounds.bottom - (isVertical ? 0 : 24);
      const endX = isVertical
        ? nextCenterX
        : (movesRight ? nextBounds.left : nextBounds.right);
      const endY = nextBounds.top + (isVertical ? 0 : 24);
      const gap = Math.max(1, endY - startY);
      const midpointX = (startX + endX) / 2;
      const midpointY = (startY + endY) / 2;
      const direction = isVertical ? (index % 2 === 0 ? 1 : -1) : Math.sign(nextCenterX - cardCenterX);
      const bend = direction * (isVertical
        ? Math.min(38, Math.max(24, width * 0.065))
        : Math.min(96, Math.max(52, Math.abs(endX - startX) * 0.56)));
      const pathData = `M ${startX} ${startY} C ${startX + bend} ${startY + gap * 0.28}, ${midpointX + bend} ${midpointY - gap * 0.18}, ${midpointX} ${midpointY} C ${midpointX - bend} ${midpointY + gap * 0.18}, ${endX - bend} ${endY - gap * 0.28}, ${endX} ${endY}`;

      const mask = document.createElementNS(svgNamespace, "mask");
      const maskPath = document.createElementNS(svgNamespace, "path");
      const routePath = document.createElementNS(svgNamespace, "path");
      const maskId = `skills-route-mask-${index}`;
      mask.id = maskId;
      mask.setAttribute("maskUnits", "userSpaceOnUse");
      mask.setAttribute("maskContentUnits", "userSpaceOnUse");
      mask.setAttribute("x", "0");
      mask.setAttribute("y", "0");
      mask.setAttribute("width", String(width));
      mask.setAttribute("height", String(height));
      maskPath.setAttribute("d", pathData);
      maskPath.setAttribute("pathLength", "1");
      maskPath.setAttribute("fill", "none");
      maskPath.setAttribute("stroke", "white");
      maskPath.setAttribute("stroke-width", "6");
      maskPath.setAttribute("stroke-linecap", "round");
      maskPath.setAttribute("stroke-dasharray", "1");
      maskPath.setAttribute("stroke-dashoffset", "1");
      routePath.setAttribute("d", pathData);
      routePath.setAttribute("mask", `url(#${maskId})`);
      routePath.classList.add("skills-route-line");
      mask.appendChild(maskPath);
      definitions.appendChild(mask);
      segments.push(routePath);
      skillRouteMasks.push(maskPath);
    });

    skillsRoute.replaceChildren(definitions, ...segments);
    updateSkillsRoute();
  }

  function updateSkillsRoute() {
    if (!skillsGrid || !skillRouteMasks.length) return;

    const gridBounds = skillsGrid.getBoundingClientRect();
    const gridStart = window.scrollY + gridBounds.top - window.innerHeight * 0.55;
    const gridEnd = window.scrollY + gridBounds.bottom - window.innerHeight * 0.55;
    const progress = reduceMotion.matches
      ? 1
      : Math.max(0, Math.min(1, (window.scrollY - gridStart) / Math.max(1, gridEnd - gridStart)));

    skillRouteMasks.forEach((maskPath, index) => {
      const segmentProgress = Math.max(0, Math.min(1, progress * skillRouteMasks.length - index));
      maskPath.setAttribute("stroke-dashoffset", String(1 - segmentProgress));
    });

    const sectionBounds = skillsGrid.parentElement.getBoundingClientRect();
    const sectionIsVisible = sectionBounds.bottom > 0 && sectionBounds.top < window.innerHeight;
    const focusY = window.innerHeight * 0.48;
    let activeCard = null;
    let nearestDistance = Infinity;

    if (sectionIsVisible) {
      skillCards.forEach((card) => {
        const bounds = card.getBoundingClientRect();
        const distance = Math.abs(bounds.top + bounds.height / 2 - focusY);
        if (distance < nearestDistance) {
          activeCard = card;
          nearestDistance = distance;
        }
      });
    }

    skillCards.forEach((card) => card.classList.toggle("is-current", card === activeCard));
  }

  buildSkillsRoute();
  window.addEventListener("resize", buildSkillsRoute, { passive: true });
  document.fonts?.ready.then(buildSkillsRoute);

  const navigationLinks = [...document.querySelectorAll(".nav-links a")];
  const pageSections = [...document.querySelectorAll("#main-content > section[id]")];
  const scrollButterfly = document.querySelector(".scroll-butterfly");
  const butterflyStart = document.querySelector(".hero-actions .button-gold");
  const butterflySections = pageSections
    .filter((section) => section.classList.contains("content-section"))
    .map((section) => ({ section, heading: section.querySelector(".section-heading h2") }))
    .filter((item) => item.heading);
  let butterflyFrame = 0;
  let butterflyPosition = null;

  function getButterflyAnchors() {
    if (!butterflyStart) return [];
    const scrollY = window.scrollY;
    const startBounds = butterflyStart.getBoundingClientRect();
    const anchors = [{
      scroll: 0,
      x: startBounds.left + startBounds.width / 2,
      y: scrollY + startBounds.top - 32,
      scale: .72
    }];

    butterflySections.forEach(({ section, heading }) => {
      const sectionBounds = section.getBoundingClientRect();
      const headingBounds = heading.getBoundingClientRect();
      anchors.push({
        scroll: Math.max(anchors[anchors.length - 1].scroll, scrollY + sectionBounds.top),
        x: headingBounds.left + headingBounds.width / 2,
        y: scrollY + headingBounds.top - 30,
        scale: .72
      });
    });

    return anchors;
  }

  function animateScrollButterfly() {
    butterflyFrame = 0;
    if (!scrollButterfly || reduceMotion.matches) return;

    const anchors = getButterflyAnchors();
    if (!anchors.length) return;
    const scrollY = window.scrollY;
    let start = anchors[0];
    let end = anchors[anchors.length - 1];
    for (let index = 0; index < anchors.length - 1; index += 1) {
      if (scrollY <= anchors[index + 1].scroll) {
        start = anchors[index];
        end = anchors[index + 1];
        break;
      }
    }

    const segmentLength = Math.max(1, end.scroll - start.scroll);
    const progress = Math.max(0, Math.min(1, (scrollY - start.scroll) / segmentLength));
    const easedProgress = progress * progress * (3 - 2 * progress);
    const spiralProgress = Math.sin(Math.PI * easedProgress);
    const spiralAngle = easedProgress * Math.PI * 4;
    const spiralRadius = Math.min(64, window.innerWidth * .06) * spiralProgress;
    const horizontalSweep = Math.min(280, window.innerWidth * .25, Math.max(0, window.innerWidth - 72 - Math.max(start.x, end.x)));
    const x = start.x + (end.x - start.x) * easedProgress
      + Math.sin(Math.PI * easedProgress) * horizontalSweep
      + Math.cos(spiralAngle) * spiralRadius;
    const y = start.y + (end.y - start.y) * easedProgress + Math.sin(spiralAngle) * spiralRadius - scrollY;
    const scale = start.scale + Math.sin(Math.PI * easedProgress) * .82;
    const pathAngle = Math.atan2(end.y - start.y, end.x - start.x) * .12;
    const angle = Math.max(-22, Math.min(22, pathAngle + Math.sin(spiralAngle) * 18));
    const target = { x, y, scale, angle };

    if (!butterflyPosition) {
      butterflyPosition = target;
    } else {
      const follow = .14;
      butterflyPosition.x += (target.x - butterflyPosition.x) * follow;
      butterflyPosition.y += (target.y - butterflyPosition.y) * follow;
      butterflyPosition.scale += (target.scale - butterflyPosition.scale) * follow;
      butterflyPosition.angle += (target.angle - butterflyPosition.angle) * follow;
    }

    scrollButterfly.style.transform = `translate3d(${butterflyPosition.x}px, ${butterflyPosition.y}px, 0) translate(-50%, -50%) rotate(${butterflyPosition.angle}deg) scale(${butterflyPosition.scale})`;
    const remaining = Math.abs(target.x - butterflyPosition.x)
      + Math.abs(target.y - butterflyPosition.y)
      + Math.abs(target.scale - butterflyPosition.scale) * 40;
    if (remaining > .4) butterflyFrame = window.requestAnimationFrame(animateScrollButterfly);
  }

  function queueScrollButterfly() {
    if (!scrollButterfly || reduceMotion.matches || butterflyFrame) return;
    butterflyFrame = window.requestAnimationFrame(animateScrollButterfly);
  }

  window.addEventListener("scroll", queueScrollButterfly, { passive: true });
  window.addEventListener("resize", queueScrollButterfly, { passive: true });
  butterflyStart?.closest(".hero-actions")?.addEventListener("transitionend", (event) => {
    if (event.propertyName === "transform") queueScrollButterfly();
  });
  queueScrollButterfly();
  window.setTimeout(queueScrollButterfly, 950);

  function updateActiveNavigation() {
    if (!pageSections.length) return;
    const marker = window.scrollY + Math.max(header.offsetHeight + 32, window.innerHeight * 0.35);
    let activeSection = pageSections[0];
    pageSections.forEach((section) => {
      if (section.getBoundingClientRect().top + window.scrollY <= marker) activeSection = section;
    });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
      activeSection = pageSections[pageSections.length - 1];
    }

    navigationLinks.forEach((link) => {
      const active = link.hash === `#${activeSection.id}`;
      link.classList.toggle("active", active);
      if (active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }

  function updatePageChrome() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const percentage = max > 0 ? (window.scrollY / max) * 100 : 0;
    progress.style.width = `${Math.min(100, percentage)}%`;
    header.classList.toggle("scrolled", window.scrollY > 30);
    backToTop.classList.toggle("visible", window.scrollY > 500);
    updateActiveNavigation();
    updateSkillsRoute();

    if (!reduceMotion.matches) {
      const sky = document.querySelector(".paris-sky");
      if (sky) sky.style.transform = `translateY(${Math.min(window.scrollY * 0.08, 70)}px)`;
    }
  }
  window.addEventListener("scroll", updatePageChrome, { passive: true });
  updatePageChrome();

  backToTop?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: reduceMotion.matches ? "auto" : "smooth" });
  });

  const sectionTransition = document.createElement("div");
  sectionTransition.className = "page-transition";
  sectionTransition.setAttribute("aria-hidden", "true");
  sectionTransition.innerHTML = '<div class="transition-content"><p class="transition-kicker">Muthu Sahana Portfolio</p><p class="transition-destination"></p><div class="transition-marquee"><span>Muthu Sahana Portfolio&nbsp;&nbsp;Muthu Sahana Portfolio&nbsp;&nbsp;</span><span aria-hidden="true">Muthu Sahana Portfolio&nbsp;&nbsp;Muthu Sahana Portfolio&nbsp;&nbsp;</span></div></div>';
  document.body.appendChild(sectionTransition);

  const transitionDestination = sectionTransition.querySelector(".transition-destination");
  let transitionCoverTimer = 0;
  let transitionFinishTimer = 0;
  let pendingSection = null;

  function showSection(section, label) {
    pendingSection = section;
    transitionDestination.textContent = label;
    window.clearTimeout(transitionCoverTimer);
    window.clearTimeout(transitionFinishTimer);
    sectionTransition.classList.remove("play");
    void sectionTransition.offsetWidth;
    sectionTransition.classList.add("play");

    transitionCoverTimer = window.setTimeout(() => {
      if (!pendingSection) return;
      const top = window.scrollY + pendingSection.getBoundingClientRect().top;
      window.scrollTo(0, Math.max(0, top));
      updatePageChrome();
    }, 290);
    transitionFinishTimer = window.setTimeout(() => {
      sectionTransition.classList.remove("play");
      pendingSection = null;
      updatePageChrome();
    }, 780);
  }

  document.addEventListener("click", (event) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || reduceMotion.matches) return;
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;

    const destination = new URL(link.href, window.location.href);
    if (destination.pathname !== window.location.pathname || destination.search !== window.location.search) return;
    const target = document.getElementById(decodeURIComponent(destination.hash.slice(1)));
    if (!pageSections.includes(target)) return;

    event.preventDefault();
    if (window.location.hash !== destination.hash) {
      window.history.pushState(null, "", destination.hash);
    }

    const sectionHeading = target.querySelector("h1, h2");
    const label = target.id === "home"
      ? "Muthu Sahana Portfolio"
      : sectionHeading?.textContent.trim() || link.textContent.trim();
    showSection(target, label);
  });

  document.querySelectorAll(".project-expand").forEach((button) => {
    button.addEventListener("click", () => {
      const expanded = button.getAttribute("aria-expanded") === "true";
      button.setAttribute("aria-expanded", String(!expanded));
      button.firstChild.textContent = expanded ? "View project details " : "Hide project details ";
      button.querySelector("span").textContent = expanded ? "+" : "−";
      const details = button.nextElementSibling;
      details.hidden = expanded;
    });
  });

  const filterButtons = document.querySelectorAll(".filter-button");
  const certificates = document.querySelectorAll(".certificate-card");
  const achievementGrid = document.querySelector(".achievement-grid");
  const achievementCounter = document.querySelector(".achievement-counter");
  const previousAchievement = document.querySelector(".achievement-prev");
  const nextAchievement = document.querySelector(".achievement-next");
  let visibleCertificates = [...certificates];
  let activeCertificateIndex = 0;
  let certificatePointerStart = null;
  let suppressCertificateClick = false;

  function renderAchievementCarousel() {
    const isNarrow = window.matchMedia("(max-width: 760px)").matches;
    const offsetStep = isNarrow ? 120 : 104;
    visibleCertificates.forEach((card, index) => {
      const count = visibleCertificates.length;
      let offset = index - activeCertificateIndex;
      if (count > 1) {
        offset = ((offset + Math.floor(count / 2)) % count + count) % count - Math.floor(count / 2);
      }

      const distance = Math.abs(offset);
      card.style.setProperty("--slide-offset", `${offset * offsetStep}%`);
      card.style.setProperty("--slide-rotation", `${offset * -17}deg`);
      card.style.setProperty("--slide-scale", distance === 0 ? "1" : distance === 1 ? ".9" : ".68");
      card.style.setProperty("--slide-opacity", distance === 0 ? "1" : distance === 1 ? ".78" : distance === 2 ? ".38" : "0");
      card.style.zIndex = String(10 - distance);
      card.classList.toggle("is-active", distance === 0);
      card.classList.toggle("is-near", distance === 1);
      card.classList.toggle("is-far", distance === 2);
      card.classList.toggle("is-offstage", distance > 2);
      card.setAttribute("aria-hidden", String(distance > 2));
      card.setAttribute("aria-roledescription", "slide");
      card.setAttribute("aria-label", `${card.dataset.title}, ${index + 1} of ${count}`);
      card.tabIndex = distance <= 1 ? 0 : -1;
    });

    if (achievementCounter) {
      achievementCounter.textContent = `${String(activeCertificateIndex + 1).padStart(2, "0")} / ${String(visibleCertificates.length).padStart(2, "0")}`;
    }
  }

  function moveAchievementCarousel(direction) {
    if (!visibleCertificates.length) return;
    activeCertificateIndex = (activeCertificateIndex + direction + visibleCertificates.length) % visibleCertificates.length;
    renderAchievementCarousel();
  }

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      filterButtons.forEach((item) => {
        item.classList.remove("active");
        item.setAttribute("aria-pressed", "false");
      });
      button.classList.add("active");
      button.setAttribute("aria-pressed", "true");
      const filter = button.dataset.filter;
      visibleCertificates = [...certificates].filter((card) => filter === "all" || card.dataset.category === filter);
      certificates.forEach((card) => {
        const isVisible = visibleCertificates.includes(card);
        card.classList.toggle("is-hidden", !isVisible);
        card.setAttribute("aria-hidden", String(!isVisible));
        if (!isVisible) card.tabIndex = -1;
      });
      activeCertificateIndex = 0;
      renderAchievementCarousel();
    });
  });

  filterButtons.forEach((button) => {
    button.setAttribute("aria-pressed", String(button.classList.contains("active")));
  });
  previousAchievement?.addEventListener("click", () => moveAchievementCarousel(-1));
  nextAchievement?.addEventListener("click", () => moveAchievementCarousel(1));
  achievementGrid?.addEventListener("pointerdown", (event) => {
    const captureTarget = event.target.closest(".certificate-card") || achievementGrid;
    captureTarget.setPointerCapture(event.pointerId);
    certificatePointerStart = {
      x: event.clientX,
      y: event.clientY,
      lastX: event.clientX,
      lastY: event.clientY
    };
  });
  achievementGrid?.addEventListener("pointermove", (event) => {
    if (!certificatePointerStart) return;
    certificatePointerStart.lastX = event.clientX;
    certificatePointerStart.lastY = event.clientY;
  });
  function completeAchievementSwipe(clientX, clientY) {
    if (!certificatePointerStart) return;
    const deltaX = clientX - certificatePointerStart.x;
    const deltaY = clientY - certificatePointerStart.y;
    certificatePointerStart = null;
    if (Math.abs(deltaX) < 48 || Math.abs(deltaX) < Math.abs(deltaY)) return;
    suppressCertificateClick = true;
    window.setTimeout(() => { suppressCertificateClick = false; }, 0);
    moveAchievementCarousel(deltaX < 0 ? 1 : -1);
  }
  achievementGrid?.addEventListener("pointerup", (event) => {
    completeAchievementSwipe(event.clientX, event.clientY);
  });
  achievementGrid?.addEventListener("pointercancel", (event) => {
    if (!certificatePointerStart) return;
    if (event.pointerType === "mouse") return;
    completeAchievementSwipe(certificatePointerStart.lastX, certificatePointerStart.lastY);
  });
  window.addEventListener("mouseup", (event) => {
    completeAchievementSwipe(event.clientX, event.clientY);
  });
  achievementGrid?.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    moveAchievementCarousel(event.key === "ArrowRight" ? 1 : -1);
    visibleCertificates[activeCertificateIndex]?.focus();
  });
  window.addEventListener("resize", renderAchievementCarousel);
  renderAchievementCarousel();

  document.querySelectorAll(".copy-button").forEach((button) => {
    button.addEventListener("click", async () => {
      const value = button.dataset.copy;
      const feedback = document.querySelector(".copy-feedback");
      try {
        await navigator.clipboard.writeText(value);
        feedback.textContent = "Copied!";
      } catch {
        const field = document.createElement("textarea");
        field.value = value;
        field.style.position = "fixed";
        field.style.opacity = "0";
        document.body.appendChild(field);
        field.select();
        document.execCommand("copy");
        field.remove();
        feedback.textContent = "Copied!";
      }
      window.setTimeout(() => { feedback.textContent = ""; }, 2400);
    });
  });

  const lightbox = document.querySelector(".lightbox");
  const lightboxImage = lightbox?.querySelector("img");
  const lightboxCaption = lightbox?.querySelector("figcaption");
  const lightboxClose = lightbox?.querySelector(".lightbox-close");
  const lightboxPrev = lightbox?.querySelector(".lightbox-prev");
  const lightboxNext = lightbox?.querySelector(".lightbox-next");
  let lightboxCards = [];
  let lightboxIndex = 0;
  let lightboxOrigin = null;

  function setLightboxCard(index) {
    if (!lightboxCards.length) return;
    lightboxIndex = (index + lightboxCards.length) % lightboxCards.length;
    const card = lightboxCards[lightboxIndex];
    lightboxImage.src = card.dataset.full;
    lightboxImage.alt = card.querySelector("img")?.alt || card.dataset.title;
    lightboxCaption.textContent = card.dataset.title;
  }

  function openLightbox(card) {
    const section = card.closest("section");
    lightboxCards = [...section.querySelectorAll(".art-card, .certificate-card")]
      .filter((item) => !item.classList.contains("is-hidden"));
    lightboxIndex = lightboxCards.indexOf(card);
    lightboxOrigin = card;
    setLightboxCard(lightboxIndex);
    lightbox.showModal();
  }

  document.querySelectorAll(".art-card, .certificate-card").forEach((card) => {
    card.addEventListener("click", (event) => {
      if (suppressCertificateClick && card.classList.contains("certificate-card")) {
        event.preventDefault();
        return;
      }
      openLightbox(card);
    });
  });
  lightboxClose?.addEventListener("click", () => lightbox.close());
  lightboxPrev?.addEventListener("click", () => setLightboxCard(lightboxIndex - 1));
  lightboxNext?.addEventListener("click", () => setLightboxCard(lightboxIndex + 1));
  lightbox?.addEventListener("close", () => lightboxOrigin?.focus());
  lightbox?.addEventListener("click", (event) => {
    if (event.target === lightbox) lightbox.close();
  });
  document.addEventListener("keydown", (event) => {
    if (!lightbox?.open) return;
    if (event.key === "ArrowLeft") setLightboxCard(lightboxIndex - 1);
    if (event.key === "ArrowRight") setLightboxCard(lightboxIndex + 1);
  });

  if (!reduceMotion.matches && window.matchMedia("(pointer: fine)").matches) {
    document.querySelectorAll(".project-card, .skill-card, .art-card").forEach((card) => {
      card.addEventListener("mousemove", (event) => {
        const rect = card.getBoundingChildRect?.() || card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${y * -3}deg) rotateY(${x * 3}deg) translateY(-4px)`;
      });
      card.addEventListener("mouseleave", () => {
        card.style.transform = "";
      });
    });
  }

  const leafLayer = document.createElement("div");
  leafLayer.className = "falling-leaf-layer";
  leafLayer.setAttribute("role", "group");
  leafLayer.setAttribute("aria-label", "Interactive falling leaves");
  document.body.appendChild(leafLayer);

  const leafSvg = '<svg viewBox="0 0 28 34" aria-hidden="true"><path class="leaf-shape" d="M13 1 16 7 22 4 21 11 27 10 23 16 27 20 20 21 21 28 15 25 14 33 12 33 11 25 5 28 6 21 0 20 4 16 1 10 7 11 6 4 12 7Z"/><path class="leaf-stem" d="m13 19 1 13"/></svg>';
  const heartSvg = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-8.5-5.3-9.8-10.2C.7 5.4 7 2.2 12 7c5-4.8 11.3-1.6 9.8 3.8C20.5 15.7 12 21 12 21Z"/></svg>';

  function addFallingLeaf(delay = 0) {
    const leaf = document.createElement("button");
    const duration = 19 + Math.random() * 12;
    leaf.type = "button";
    leaf.className = "maple-leaf";
    leaf.setAttribute("aria-label", "Turn a falling maple leaf into a heart");
    leaf.innerHTML = leafSvg;
    leaf.style.left = `${5 + Math.random() * 90}%`;
    leaf.style.setProperty("--sway-one", `${-20 + Math.random() * 40}px`);
    leaf.style.setProperty("--sway-two", `${-24 + Math.random() * 48}px`);
    leaf.style.setProperty("--sway-three", `${-18 + Math.random() * 36}px`);
    leaf.style.setProperty("--leaf-static-top", `${8 + Math.random() * 76}vh`);
    leaf.style.animationDuration = `${duration}s`;
    leaf.style.animationDelay = `${delay - Math.random() * duration}s`;
    leafLayer.appendChild(leaf);
  }

  const leafCount = window.matchMedia("(max-width: 600px)").matches ? 3 : 5;
  for (let index = 0; index < leafCount; index += 1) addFallingLeaf(index * 2.2);

  leafLayer.addEventListener("click", (event) => {
    const leaf = event.target.closest(".maple-leaf");
    if (!leaf) return;

    const bounds = leaf.getBoundingClientRect();
    leaf.className = "maple-heart";
    leaf.disabled = true;
    leaf.setAttribute("aria-label", "A heart is flying away");
    leaf.style.left = `${bounds.left + bounds.width / 2}px`;
    leaf.style.top = `${bounds.top + bounds.height / 2}px`;
    leaf.style.right = "auto";
    leaf.style.animationDelay = "0ms";
    leaf.style.animationDuration = reduceMotion.matches ? "300ms" : "900ms";
    leaf.style.setProperty("--heart-drift", `${-24 + Math.random() * 48}px`);
    leaf.innerHTML = heartSvg;

    leaf.addEventListener("animationend", () => {
      leaf.remove();
      addFallingLeaf();
    }, { once: true });
  });

  document.getElementById("year").textContent = new Date().getFullYear();
})();
