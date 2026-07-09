const canvas = document.getElementById("c");
const ctx = canvas.getContext("2d");
const loading = document.getElementById("loading");

const frameCount = 240;
const frames = Array.from({ length: frameCount }, (_, index) => {
  const frameNumber = String(index + 1).padStart(3, "0");
  return `assets/frames/ezgif-frame-${frameNumber}.jpg`;
});

const images = [];
let loadedCount = 0;
let firstFrameReady = false;
let targetProgress = 0;
let easedProgress = 0;

function resizeCanvas() {
  const dpr = window.devicePixelRatio || 1;
  const width = window.innerWidth;
  const height = window.innerHeight;

  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function updateScrollProgress() {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  targetProgress = scrollable > 0 ? window.scrollY / scrollable : 0;
  targetProgress = Math.min(1, Math.max(0, targetProgress));
  document.documentElement.style.setProperty("--scroll", targetProgress.toFixed(4));
}

function currentFrameIndex() {
  easedProgress += (targetProgress - easedProgress) * 0.08;
  return Math.min(frameCount - 1, Math.max(0, Math.round(easedProgress * (frameCount - 1))));
}

function drawImageCover(image) {
  const width = window.innerWidth;
  const height = window.innerHeight;
  const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
  const drawWidth = image.naturalWidth * scale;
  const drawHeight = image.naturalHeight * scale;
  const x = (width - drawWidth) / 2;
  const y = (height - drawHeight) / 2;

  ctx.clearRect(0, 0, width, height);
  ctx.drawImage(image, x, y, drawWidth, drawHeight);
}

function draw() {
  const image = images[currentFrameIndex()] || images.find((item) => item.complete);

  if (image && image.complete && image.naturalWidth > 0) {
    drawImageCover(image);
  }

  requestAnimationFrame(draw);
}

function updateDepth() {
  const viewportMiddle = window.innerHeight / 2;

  document.querySelectorAll("[data-depth]").forEach((element) => {
    const rect = element.getBoundingClientRect();
    const elementMiddle = rect.top + rect.height / 2;
    const distance = (elementMiddle - viewportMiddle) / window.innerHeight;
    const depth = Number(element.dataset.depth || 0);

    element.style.setProperty("--depth-x", (distance * depth * -90).toFixed(2));
    element.style.setProperty("--depth-y", (distance * depth * 70).toFixed(2));
  });
}

function revealOnScroll() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle("is-visible", entry.isIntersecting);
      });
    },
    { threshold: 0.22 }
  );

  document.querySelectorAll(".reveal").forEach((element) => observer.observe(element));
}

function preloadFrames() {
  frames.forEach((src, index) => {
    const image = new Image();

    image.onload = () => {
      loadedCount += 1;

      if (index === 0) {
        firstFrameReady = true;
        loading.style.display = "none";
      }

      loading.textContent = `Loading ${Math.round((loadedCount / frameCount) * 100)}%`;
    };

    image.onerror = () => {
      console.error(`Could not load frame: ${src}`);
    };

    image.src = src;
    images[index] = image;
  });
}

window.addEventListener("resize", resizeCanvas);
window.addEventListener("resize", updateScrollProgress);
window.addEventListener(
  "scroll",
  () => {
    updateScrollProgress();
    updateDepth();
  },
  { passive: true }
);

resizeCanvas();
updateScrollProgress();
updateDepth();
revealOnScroll();
preloadFrames();
requestAnimationFrame(draw);

setTimeout(() => {
  if (!firstFrameReady) {
    loading.textContent = "Still loading frames...";
  }
}, 3000);
