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

// Galeria de fotografia: transição "Cinema". As fotos vêm da lista no HTML.
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const strip = document.querySelector(".strip");
const slides = [...strip.children].map((item) => [...item.querySelectorAll("img")].map((img) => [img.getAttribute("src"), img.alt]));
const cinema = document.createElement("div");
const play = document.querySelector(".play");
let columns = 0;
let first = 0;
let auto = !calm;
let visible = false;
let timer;
let turn = 0;

cinema.className = "cinema";
strip.replaceWith(cinema);

const wrap = (index) => (index + slides.length) % slides.length;

function createSlide(index, column) {
  const slide = document.createElement("div");
  slide.className = slides[index].length > 1 ? "slide two" : "slide";
  slide.style.setProperty("--k", column);
  slides[index].forEach(([src, alt]) => {
    const img = new Image();
    img.src = src;
    img.alt = alt;
    img.draggable = false;
    slide.append(img);
  });
  return slide;
}

const createSlides = () => Array.from({ length: columns }, (_, column) => createSlide(wrap(first + column), column));

function schedule() {
  clearTimeout(timer);
  if (auto && visible) timer = setTimeout(() => showNext(1), 4800);
}

function buildCinema() {
  const count = innerWidth > 1000 ? 3 : innerWidth > 640 ? 2 : 1;
  if (count === columns) return;
  columns = count;
  turn += 1;
  cinema.style.setProperty("--n", columns);
  cinema.replaceChildren(
    ...createSlides().map((slide) => {
      const column = document.createElement("div");
      column.append(slide);
      return column;
    }),
  );
  schedule();
}

async function showNext(direction) {
  clearTimeout(timer);
  turn += 1;
  const current = turn;
  first = wrap(first + direction * columns);
  const next = createSlides();
  await Promise.all(next.flatMap((slide) => [...slide.children].map((img) => img.decode().catch(() => {}))));
  if (current !== turn) return;
  next.forEach((slide, index) => {
    const column = cinema.children[index];
    slide.classList.add("in");
    column.append(slide);
    while (column.children.length > 3) column.firstChild.remove();
    setTimeout(() => {
      while (slide.previousSibling) slide.previousSibling.remove();
    }, calm ? 0 : 2100);
  });
  schedule();
}

function updatePlay() {
  play.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${auto ? "M9 6v12M15 6v12" : "m8 5 11 7-11 7z"}" /></svg>`;
  play.setAttribute("aria-label", auto ? "Pausar" : "Continuar");
}

play.addEventListener("click", () => {
  auto = !auto;
  updatePlay();
  schedule();
});
document.querySelectorAll(".arrows [data-dir]").forEach((button) => {
  button.addEventListener("click", () => showNext(Number(button.dataset.dir)));
});

let startX = null;
cinema.addEventListener("pointerdown", (event) => {
  startX = event.clientX;
});
addEventListener("pointerup", (event) => {
  if (startX !== null && Math.abs(event.clientX - startX) > 40) showNext(event.clientX < startX ? 1 : -1);
  startX = null;
});
addEventListener("pointercancel", () => {
  startX = null;
});

new IntersectionObserver(
  ([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  },
  { threshold: 0.35 },
).observe(cinema);
addEventListener("resize", buildCinema);
updatePlay();
buildCinema();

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
