import "../styles/daybook.css";
const english = () => location.pathname.startsWith("/en/");
let typed = "";
document.addEventListener("keydown", (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    const desktop =
      document.querySelector<HTMLInputElement>("#search-bar input");
    if (desktop?.offsetWidth) desktop.focus();
    else {
      document.getElementById("search-switch")?.click();
      document
        .querySelector<HTMLInputElement>("#search-bar-inside input")
        ?.focus();
    }
    return;
  }
  if (
    e.target instanceof HTMLElement &&
    e.target.closest("input,textarea,select,[contenteditable]")
  )
    return;
  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
  typed = (typed + e.key).slice(-3);
  if (typed === "727") location.assign((english() ? "/en" : "") + "/way/#727");
});
function init() {
  const en = english(),
    h = new Date().getHours();
  const t = (a: string, b: string) => (en ? b : a);
  const film = document.querySelector<HTMLElement>("[data-film]");
  if (film) {
    film.classList.toggle("golden", h >= 16 && h < 19);
    if (film.dataset.film === "garden")
      film.onclick = (e) => {
        const circle = document.createElement("i");
        circle.className = "water-ring";
        circle.style.left = e.clientX + "px";
        circle.style.top = e.clientY + "px";
        document.body.append(circle);
        setTimeout(() => circle.remove(), 950);
      };
  }
  const book = document.querySelector("route-book");
  if (book && location.hash === "#727" && !book.querySelector("#secret")) {
    const secret = book.prepend.bind(book),
      a = document.createElement("p");
    a.id = "secret";
    a.textContent = t(
      "07:27　这班车没有终点，想在哪一站下车都行。",
      "07:27　No terminus today. Get off wherever you like.",
    );
    secret(a);
  }
  const post = document.querySelector(
    "project-lab,.essay-story,article[data-pagefind-body]",
  );
  if (
    post &&
    location.pathname.includes("/posts/") &&
    !location.hash &&
    !document.querySelector("#resume")
  ) {
    try {
      const y = Number(localStorage.getItem("page:" + location.pathname));
      if (y > 400) {
        const b = document.createElement("button");
        b.id = "resume";
        b.textContent = t("接着读 ↓", "Resume ↓");
        b.onclick = () => {
          scrollTo(0, y);
          b.remove();
        };
        document.querySelector("#content-wrapper")?.prepend(b);
      }
    } catch {}
  }
}
try {
  document.documentElement.toggleAttribute(
    "data-still",
    localStorage.getItem("still") === "true",
  );
} catch {}
let timer = 0;
addEventListener(
  "scroll",
  () => {
    clearTimeout(timer);
    const path = location.pathname;
    if (path.includes("/posts/"))
      timer = window.setTimeout(() => {
        if (location.pathname === path && scrollY > 0)
          try {
            localStorage.setItem("page:" + path, String(scrollY));
          } catch {}
      }, 250);
  },
  { passive: true },
);
init();
document.addEventListener("swup:visit:end", init);
document.addEventListener("astro:page-load", init);
