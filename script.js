"use strict";

const yearElement = document.querySelector("#current-year");
const customCursor = document.querySelector(".custom-cursor");

if (yearElement) {
  yearElement.textContent = String(new Date().getFullYear());
}

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const profileAvatar = document.querySelector(".profile-avatar");
const hero = document.querySelector(".hero");
const wordmarkLogo = document.querySelector(".wordmark-mark");
const siteHeader = document.querySelector(".site-header");
const supportsFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

const bindPointerEffect = (element, boundary, proximityRange) => {
  let pointerX = 0;
  let pointerY = 0;
  let animationFrame = 0;

  const resetPointerEffect = () => {
    element.classList.remove("is-near");
    element.style.setProperty("--parallax-x", "0px");
    element.style.setProperty("--parallax-y", "0px");
  };

  boundary.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse" && event.pointerType !== "pen") {
      resetPointerEffect();
      return;
    }

    pointerX = event.clientX;
    pointerY = event.clientY;

    if (!animationFrame) {
      animationFrame = window.requestAnimationFrame(() => {
        animationFrame = 0;
        const bounds = element.getBoundingClientRect();
        const closestX = Math.max(bounds.left, Math.min(pointerX, bounds.right));
        const closestY = Math.max(bounds.top, Math.min(pointerY, bounds.bottom));
        const distance = Math.hypot(pointerX - closestX, pointerY - closestY);

        if (distance >= proximityRange) {
          resetPointerEffect();
          return;
        }

        const strength = 1 - distance / proximityRange;
        const offsetX = ((pointerX - (bounds.left + bounds.width / 2)) / (bounds.width / 2)) * strength;
        const offsetY = ((pointerY - (bounds.top + bounds.height / 2)) / (bounds.height / 2)) * strength;

        element.classList.add("is-near");
        element.style.setProperty("--parallax-x", `${(offsetX * 2).toFixed(2)}px`);
        element.style.setProperty("--parallax-y", `${(offsetY * 2).toFixed(2)}px`);
      });
    }
  });

  boundary.addEventListener("pointerleave", resetPointerEffect);
};

if (supportsFinePointer && !prefersReducedMotion) {
  if (profileAvatar && hero) {
    bindPointerEffect(profileAvatar, hero, 170);
  }

  if (wordmarkLogo && siteHeader) {
    bindPointerEffect(wordmarkLogo, siteHeader, 80);
  }
}

if (customCursor && supportsFinePointer) {
  document.documentElement.classList.add("has-custom-cursor");

  const trailParticles = [...document.querySelectorAll(".cursor-trail span")];
  let pointerX = 0;
  let pointerY = 0;
  let cursorFrame = 0;
  let previousParticleX = null;
  let previousParticleY = null;
  let lastParticleTime = 0;
  let nextParticle = 0;

  document.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse" && event.pointerType !== "pen") {
      return;
    }

    pointerX = event.clientX;
    pointerY = event.clientY;

    if (!cursorFrame) {
      cursorFrame = window.requestAnimationFrame(() => {
        cursorFrame = 0;
        customCursor.style.setProperty("--cursor-x", `${pointerX}px`);
        customCursor.style.setProperty("--cursor-y", `${pointerY}px`);
        customCursor.classList.add("is-visible");

        if (prefersReducedMotion || !trailParticles.length) {
          return;
        }

        const now = performance.now();
        if (previousParticleX === null || previousParticleY === null) {
          previousParticleX = pointerX;
          previousParticleY = pointerY;
          lastParticleTime = now;
          return;
        }

        const movementX = pointerX - previousParticleX;
        const movementY = pointerY - previousParticleY;
        const movement = Math.hypot(movementX, movementY);

        if (movement < 7 || now - lastParticleTime < 28) {
          return;
        }

        const particle = trailParticles[nextParticle];
        nextParticle = (nextParticle + 1) % trailParticles.length;
        particle.getAnimations().forEach((animation) => animation.cancel());

        const trailX = pointerX - movementX * 0.55;
        const trailY = pointerY - movementY * 0.55;
        const driftX = movementX === 0 ? (nextParticle % 2 ? 2 : -2) : -movementX * 0.75;
        const driftY = movementY === 0 ? -7 : -movementY * 0.75 - 4;

        particle.animate(
          [
            {
              opacity: 0.58,
              transform: `translate3d(${trailX}px, ${trailY}px, 0) translate(-50%, -50%) scale(0.85) rotate(0deg)`
            },
            {
              opacity: 0.28,
              offset: 0.45,
              transform: `translate3d(${trailX + driftX * 0.55}px, ${trailY + driftY * 0.55}px, 0) translate(-50%, -50%) scale(0.62) rotate(18deg)`
            },
            {
              opacity: 0,
              transform: `translate3d(${trailX + driftX}px, ${trailY + driftY}px, 0) translate(-50%, -50%) scale(0.2) rotate(34deg)`
            }
          ],
          { duration: 340, easing: "cubic-bezier(0.2, 0.65, 0.4, 1)", fill: "both" }
        );

        previousParticleX = pointerX;
        previousParticleY = pointerY;
        lastParticleTime = now;
      });
    }
  });

  document.addEventListener("pointerover", (event) => {
    if (event.pointerType !== "mouse" && event.pointerType !== "pen") {
      return;
    }

    const target = event.target instanceof Element ? event.target : null;
    const interactiveTarget = target?.closest(
      "a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), summary, [role='button'], .profile-avatar"
    );
    customCursor.classList.toggle("is-interactive", Boolean(interactiveTarget));
  });

  document.addEventListener("pointerleave", () => {
    customCursor.classList.remove("is-visible", "is-interactive");
    previousParticleX = null;
    previousParticleY = null;
  });
}
