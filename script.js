const menuButton = document.querySelector(".menu-button");
const navLinks = document.querySelector(".nav-links");

menuButton.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(isOpen));
  menuButton.setAttribute("aria-label", isOpen ? "Zavrieť menu" : "Otvoriť menu");
});

document.querySelectorAll("[data-scroll]").forEach((button) => {
  button.addEventListener("click", () => {
    document.getElementById(button.dataset.scroll)?.scrollIntoView({ behavior: "smooth" });
    navLinks.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
  });
});

const timelinePhotos = [...document.querySelectorAll(".timeline-photo")];
const mobileTimeline = window.matchMedia("(max-width: 800px)");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let timelineFrame = null;

function updateTimelineFocus() {
  timelineFrame = null;

  if (!mobileTimeline.matches || reducedMotion.matches) {
    timelinePhotos.forEach((photo) => photo.style.removeProperty("--scroll-scale"));
    return;
  }

  const center = window.innerHeight / 2;
  const range = window.innerHeight * 0.42;
  const scales = timelinePhotos.map((photo) => {
    const bounds = photo.getBoundingClientRect();
    const distance = Math.abs(bounds.top + bounds.height / 2 - center);
    const focus = Math.max(0, 1 - distance / range);
    return [photo, 0.94 + focus * 0.12];
  });

  scales.forEach(([photo, scale]) => {
    photo.style.setProperty("--scroll-scale", scale.toFixed(3));
  });
}

function scheduleTimelineUpdate() {
  if (timelineFrame === null) {
    timelineFrame = window.requestAnimationFrame(updateTimelineFocus);
  }
}

window.addEventListener("scroll", scheduleTimelineUpdate, { passive: true });
window.addEventListener("resize", scheduleTimelineUpdate, { passive: true });
scheduleTimelineUpdate();

const hero = document.querySelector(".hero");
const heroImage = hero.querySelector("img");
const heroHotspots = [...hero.querySelectorAll(".hero-hotspot")];
const heroImageVariants = {
  family: {
    src: "./images/family-wedding.jpg",
    alt: "Sima, Ľuboš a ich syn pri západe slnka",
    watch: { x: 0.585, y: 0.833 },
    earring: { x: 0.321, y: 0.287 },
  },
  simpsons: {
    src: "./images/Simpsons-Style Family at Sunset (1).png",
    alt: "Kreslená Simpsonovská podoba Simy, Ľuboša a ich syna pri západe slnka",
    watch: { x: 0.6, y: 0.87 },
    earring: { x: 0.243, y: 0.302 },
  },
};
let currentHeroVariant = "family";
let heroHotspotFrame = null;

function getObjectPositionFraction(value) {
  if (value === "left" || value === "top") return 0;
  if (value === "right" || value === "bottom") return 1;
  const percentage = Number.parseFloat(value);
  return Number.isFinite(percentage) ? percentage / 100 : 0.5;
}

function updateHeroHotspot() {
  heroHotspotFrame = null;
  if (!heroImage.complete || !heroImage.naturalWidth || !heroImage.naturalHeight) return;

  const variant = heroImageVariants[currentHeroVariant];
  const heroBounds = hero.getBoundingClientRect();
  const imageBounds = heroImage.getBoundingClientRect();
  const width = heroImage.clientWidth;
  const height = heroImage.clientHeight;
  const imageStyle = getComputedStyle(heroImage);
  const objectPosition = imageStyle.objectPosition.split(/\s+/);
  const positionX = getObjectPositionFraction(objectPosition[0]);
  const positionY = getObjectPositionFraction(objectPosition[1] || "50%");
  const imageScale =
    imageStyle.objectFit === "contain"
      ? Math.min(width / heroImage.naturalWidth, height / heroImage.naturalHeight)
      : Math.max(width / heroImage.naturalWidth, height / heroImage.naturalHeight);
  const renderedWidth = heroImage.naturalWidth * imageScale;
  const renderedHeight = heroImage.naturalHeight * imageScale;
  heroHotspots.forEach((hotspot) => {
    const target = variant[hotspot.dataset.hotspot];
    const imageX =
      imageBounds.left -
      heroBounds.left +
      target.x * renderedWidth +
      (width - renderedWidth) * positionX;
    const imageY =
      imageBounds.top -
      heroBounds.top +
      target.y * renderedHeight +
      (height - renderedHeight) * positionY;

    hotspot.style.left = `${imageX}px`;
    hotspot.style.top = `${imageY}px`;
    hotspot.hidden =
      imageX < -5.5 ||
      imageX > hero.clientWidth + 5.5 ||
      imageY < -5.5 ||
      imageY > hero.clientHeight + 5.5;
  });
}

function scheduleHeroHotspotUpdate() {
  if (heroHotspotFrame === null) {
    heroHotspotFrame = window.requestAnimationFrame(updateHeroHotspot);
  }
}

function toggleHeroImage() {
  currentHeroVariant = currentHeroVariant === "family" ? "simpsons" : "family";
  const variant = heroImageVariants[currentHeroVariant];
  heroImage.src = variant.src;
  heroImage.alt = variant.alt;
  heroHotspots.forEach((hotspot) => {
    hotspot.setAttribute("aria-pressed", String(currentHeroVariant === "simpsons"));
  });
  scheduleHeroHotspotUpdate();
}

heroHotspots.forEach((hotspot) => {
  hotspot.addEventListener("click", toggleHeroImage);
});

heroImage.addEventListener("load", scheduleHeroHotspotUpdate);
window.addEventListener("resize", scheduleHeroHotspotUpdate, { passive: true });
scheduleHeroHotspotUpdate();
