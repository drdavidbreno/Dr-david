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

// Setas da galeria de fotografia
const strip = document.querySelector(".strip");
document.querySelectorAll(".arrows button").forEach((button) => {
  button.addEventListener("click", () => {
    strip.scrollBy({ left: Number(button.dataset.dir) * strip.clientWidth * 0.7, behavior: "smooth" });
  });
});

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
