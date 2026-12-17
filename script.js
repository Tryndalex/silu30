document.querySelectorAll("[data-scroll]").forEach((button) => {
  button.addEventListener("click", () => {
    document.getElementById(button.dataset.scroll)?.scrollIntoView({ behavior: "smooth" });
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

const revealTargets = document.querySelectorAll(
  ".timeline-heading, .timeline-item, .section-heading, .venue-image, .venue-copy, .attire, .registry, .registry-icons figure, .album-heading",
);
if (!reducedMotion.matches && "IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -24px 0px" },
  );

  revealTargets.forEach((target) => {
    target.classList.add("scroll-reveal");
    revealObserver.observe(target);
  });
}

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
    watch: { x: 0.619, y: 0.665 },
    earring: { x: 0.189, y: 0.324 },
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
  const displayImage =
    currentHeroVariant === "simpsons" ? hero.querySelector(".hero-foreground") : heroImage;
  if (!displayImage.complete || !displayImage.naturalWidth || !displayImage.naturalHeight) return;
  const variant = heroImageVariants[currentHeroVariant];
  const heroBounds = hero.getBoundingClientRect();
  const imageBounds = displayImage.getBoundingClientRect();
  const width = displayImage.clientWidth;
  const height = displayImage.clientHeight;
  const imageStyle = getComputedStyle(displayImage);
  const objectPosition = imageStyle.objectPosition.split(/\s+/);
  const positionX = getObjectPositionFraction(objectPosition[0]);
  const positionY = getObjectPositionFraction(objectPosition[1] || "50%");
  const imageScale =
    imageStyle.objectFit === "contain"
      ? Math.min(width / displayImage.naturalWidth, height / displayImage.naturalHeight)
      : Math.max(width / displayImage.naturalWidth, height / displayImage.naturalHeight);
  const renderedWidth = displayImage.naturalWidth * imageScale;
  const renderedHeight = displayImage.naturalHeight * imageScale;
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
  document.body.classList.toggle("simpsons-mode", currentHeroVariant === "simpsons");
  heroImage.src = variant.src;
  heroImage.alt = variant.alt;
  heroHotspots.forEach((hotspot) => {
    hotspot.setAttribute("aria-pressed", String(currentHeroVariant === "simpsons"));
  });
  scheduleHeroHotspotUpdate();
  startHeartRain();
}

heroHotspots.forEach((hotspot) => {
  hotspot.addEventListener("click", toggleHeroImage);
});

heroImage.addEventListener("load", scheduleHeroHotspotUpdate);
hero.querySelector(".hero-foreground").addEventListener("load", scheduleHeroHotspotUpdate);
window.addEventListener("resize", scheduleHeroHotspotUpdate, { passive: true });
scheduleHeroHotspotUpdate();

function startHeartRain() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  document.querySelector(".heart-rain")?.remove();

  const heartRain = document.createElement("div");
  heartRain.className = "heart-rain";
  heartRain.setAttribute("aria-hidden", "true");
  document.body.appendChild(heartRain);

  const isSimpsons = document.body.classList.contains("simpsons-mode");
  for (let index = 0; index < 50; index += 1) {
    const colorVariant = index % 7 === 0 ? " gold" : index % 5 === 0 ? " pink" : "";
    const size = isSimpsons ? 18 + Math.random() * 14 : 8 + Math.random() * 12;
    const left = 1 + Math.random() * 98;
    const duration = 3.8 + Math.random() * 3.8;
    const delay = Math.random() * 1.4;
    const leftSway = -24 + Math.random() * 48;
    const rightSway = -24 + Math.random() * 48;
    const drift = -32 + Math.random() * 64;

    const fallingObject = isSimpsons ? document.createElement("img") : document.createElement("span");
    fallingObject.className = isSimpsons ? "falling-donut" : `falling-heart${colorVariant}`;
    fallingObject.style.left = `${left}vw`;
    fallingObject.style.setProperty("--heart-duration", `${duration}s`);
    fallingObject.style.setProperty("--heart-delay", `${delay}s`);
    fallingObject.style.setProperty("--heart-sway-left", `${leftSway}px`);
    fallingObject.style.setProperty("--heart-sway-right", `${rightSway}px`);
    fallingObject.style.setProperty("--heart-drift", `${drift}px`);

    if (isSimpsons) {
      fallingObject.src = "./images/donut.png";
      fallingObject.alt = "";
      fallingObject.draggable = false;
      fallingObject.style.width = `${size}px`;
    } else {
      fallingObject.textContent = "♥";
      fallingObject.style.fontSize = `${size}px`;
    }

    heartRain.appendChild(fallingObject);
  }

  window.setTimeout(() => heartRain.remove(), 9000);
}

startHeartRain();
window.setInterval(startHeartRain, 60 * 1000);

const countdown = document.querySelector(".countdown");
if (countdown) {
  const ceremonyDate = new Date("2027-04-23T14:00:00+02:00");
  const countdownUnits = [
    ["days", 24 * 60 * 60],
    ["hours", 60 * 60],
    ["minutes", 60],
    ["seconds", 1],
  ];

  function updateCountdown() {
    let remainingSeconds = Math.max(0, Math.floor((ceremonyDate.getTime() - Date.now()) / 1000));

    countdownUnits.forEach(([unit, secondsPerUnit]) => {
      const value = Math.floor(remainingSeconds / secondsPerUnit);
      remainingSeconds %= secondsPerUnit;
      countdown.querySelector(`[data-countdown-${unit}]`).textContent =
        String(value).padStart(2, "0");
    });

    if (ceremonyDate.getTime() <= Date.now()) {
      countdown.querySelector(".countdown-label").textContent = "Dnes si povieme áno";
    }
  }

  updateCountdown();
  window.setInterval(updateCountdown, 1000);
}

const album = document.querySelector(".album");
if (album) {
  const thumbnails = [...album.querySelectorAll(".album-thumbnail")];
  const mainImage = album.querySelector(".album-main-image");
  const counter = album.querySelector(".album-count");
  let currentPhoto = 0;

  function showAlbumPhoto(index) {
    currentPhoto = (index + thumbnails.length) % thumbnails.length;
    const thumbnail = thumbnails[currentPhoto];
    const nextImageSource = thumbnail.querySelector("img").src;

    if (mainImage.src !== nextImageSource) {
      mainImage.classList.remove("is-changing");
      mainImage.src = nextImageSource;
      void mainImage.offsetWidth;
      mainImage.classList.add("is-changing");
    }
    mainImage.alt = `Spoločná fotografia ${currentPhoto + 1}`;
    counter.textContent = `${String(currentPhoto + 1).padStart(2, "0")} / ${String(thumbnails.length).padStart(2, "0")}`;
    thumbnails.forEach((item, itemIndex) => {
      item.setAttribute("aria-pressed", String(itemIndex === currentPhoto));
    });
  }

  thumbnails.forEach((thumbnail, index) => {
    thumbnail.addEventListener("click", () => showAlbumPhoto(index));
  });
  album.querySelector("[data-album-previous]").addEventListener("click", () => {
    showAlbumPhoto(currentPhoto - 1);
  });
  album.querySelector("[data-album-next]").addEventListener("click", () => {
    showAlbumPhoto(currentPhoto + 1);
  });
}
