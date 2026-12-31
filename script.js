// Menu do celular
const burger = document.querySelector(".burger");
const menu = document.querySelector("#menu");

function setMenu(open) {
  menu.classList.toggle("open", open);
  burger.setAttribute("aria-expanded", String(open));
}

burger.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
menu.addEventListener("click", () => setMenu(false));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") setMenu(false);
});

// Galeria de fotografia: duas fileiras que andam sozinhas, em sentidos opostos.
// As fotos vêm da lista no HTML e são repetidas para a faixa não ter fim.
const strip = document.querySelector(".strip");
const play = document.querySelector(".play");
const belt = document.createElement("div");
const photos = [...strip.querySelectorAll("img")];
const GAP = 10;
let auto = !matchMedia("(prefers-reduced-motion: reduce)").matches;
let moving = false;
let lastTime = 0;
let lastX = null;
let push = 0;

const rows = [1, -1].map((direction, index) => {
  const element = document.createElement("div");
  element.className = "row";
  belt.append(element);
  return { element, direction, photos: photos.filter((_, i) => i % 2 !== index), x: 0, width: 1 };
});
belt.className = "belt";
strip.replaceWith(belt);

function place() {
  rows.forEach((row) => {
    const x = ((row.x % row.width) + row.width) % row.width;
    row.element.style.transform = `translate3d(${-x}px, 0, 0)`;
  });
}

function measure() {
  rows.forEach((row) => {
    row.width = (row.element.scrollWidth + GAP) / 2 || 1;
  });
  place();
}

function loadPhotos() {
  rows.forEach((row) => {
    if (row.element.firstChild) return;
    row.photos.forEach((img) => {
      img.loading = "eager";
      img.draggable = false;
    });
    const copies = row.photos.map((img) => {
      const copy = img.cloneNode();
      copy.alt = "";
      return copy;
    });
    row.element.append(...row.photos, ...copies);
  });
  measure();
}

function step(time) {
  if (!moving) return;
  const frames = Math.min(50, time - lastTime) / 16.7;
  lastTime = time;
  if (lastX === null) {
    push *= 0.95 ** frames;
    rows.forEach((row) => {
      row.x += ((auto ? 0.7 * row.direction : 0) + push) * frames;
    });
  }
  place();
  requestAnimationFrame(step);
}

belt.addEventListener("pointerdown", (event) => {
  lastX = event.clientX;
  push = 0;
  belt.setPointerCapture(event.pointerId);
});
belt.addEventListener("pointermove", (event) => {
  if (lastX === null) return;
  push = lastX - event.clientX;
  lastX = event.clientX;
  rows.forEach((row) => {
    row.x += push;
  });
});
["pointerup", "pointercancel"].forEach((type) => {
  belt.addEventListener(type, () => {
    lastX = null;
  });
});

function updatePlay() {
  play.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${auto ? "M9 6v12M15 6v12" : "m8 5 11 7-11 7z"}" /></svg>`;
  play.setAttribute("aria-label", auto ? "Pausar fotos" : "Continuar fotos");
}
play.addEventListener("click", () => {
  auto = !auto;
  updatePlay();
});
updatePlay();

// Só carrega e anima quando a galeria está perto da tela.
new IntersectionObserver(
  ([entry]) => {
    const start = entry.isIntersecting && !moving;
    moving = entry.isIntersecting;
    if (!start) return;
    loadPhotos();
    lastTime = performance.now();
    requestAnimationFrame(step);
  },
  { rootMargin: "600px 0px" },
).observe(belt);
addEventListener("resize", measure);

// Ampliar as artes dos procedimentos
const zoom = document.querySelector(".zoom");
const zoomImage = zoom.querySelector("img");
document.querySelectorAll(".poster").forEach((poster) => {
  poster.addEventListener("click", () => {
    zoomImage.src = poster.dataset.full;
    zoomImage.alt = poster.querySelector("img").alt;
    zoom.showModal();
  });
});
zoom.addEventListener("click", () => zoom.close());
