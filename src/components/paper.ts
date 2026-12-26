class SiteCard extends HTMLElement {
  connectedCallback() {
    const url = "https://wch727.github.io/",
      avatar = url + "assets/muichiro-hero.png";
    const en = this.lang === "en";
    this.querySelectorAll("button").forEach(
      (button, i) =>
        (button.onclick = async () => {
          const text = i
            ? [
                "Wangles",
                url,
                en
                  ? "Exploring at my own pace, under clear skies."
                  : "在晴空下，慢慢探索。",
                avatar,
                url + "friends/",
              ].join("\n")
            : avatar;
          const out = this.querySelector("output")!;
          try {
            await navigator.clipboard.writeText(text);
            out.value = en ? "Copied" : "已复制";
          } catch {
            out.value = text;
          }
        }),
    );
  }
}
class EssayControls extends HTMLElement {
  events?: AbortController;
  disconnectedCallback() {
    this.events?.abort();
  }
  connectedCallback() {
    this.events = new AbortController();
    const { signal } = this.events;
    const story = this.nextElementSibling as HTMLElement;
    if (!story) return;
    const [focus, minus, plus] = this.querySelectorAll("button");
    const paper = this.querySelector("select")!,
      dialog = this.querySelector("dialog")!;
    const progress = this.querySelector("progress")!;
    let size = parseFloat(getComputedStyle(story).fontSize);
    try {
      paper.value = localStorage.getItem("paper") || "0";
      size = Number(localStorage.getItem("type-size")) || size;
    } catch {}
    const update = () => {
      size = Math.min(26, Math.max(15, size));
      story.dataset.tone = paper.value;
      story.style.fontSize = size + "px";
      try {
        localStorage.setItem("paper", paper.value);
        localStorage.setItem("type-size", String(size));
      } catch {}
    };
    update();
    paper.onchange = update;
    minus.onclick = () => {
      size--;
      update();
    };
    plus.onclick = () => {
      size++;
      update();
    };
    const toggle = () => {
      const on = this.classList.toggle("quiet");
      focus.setAttribute("aria-pressed", String(on));
      focus.textContent =
        this.lang === "en"
          ? on
            ? "Exit"
            : "Focus"
          : on
            ? "退出专注"
            : "专注阅读";
      this.scrollIntoView({ block: "nearest" });
    };
    focus.onclick = toggle;
    window.addEventListener(
      "keydown",
      (e) => {
        if (
          e.key === "Escape" &&
          !dialog.open &&
          this.classList.contains("quiet")
        )
          toggle();
      },
      { signal },
    );
    story.querySelectorAll<HTMLButtonElement>(".view-art").forEach(
      (b) =>
        (b.onclick = () => {
          const img = b.querySelector("img")!,
            target = dialog.querySelector("img")!;
          target.src = img.src;
          target.alt = img.alt;
          dialog.showModal();
        }),
    );
    dialog.onclick = () => dialog.close();
    const scroll = () => {
      const r = story.getBoundingClientRect();
      progress.value = Math.max(
        0,
        Math.min(1, (innerHeight - r.top) / r.height),
      );
    };
    window.addEventListener("scroll", scroll, { passive: true, signal });
    scroll();
  }
}
customElements.define("essay-controls", EssayControls);
customElements.define("site-card", SiteCard);

// Restore the originating item even when the extra project rows were collapsed on mount.
document.addEventListener(
  "click",
  (e) => {
    const link =
      e.target instanceof Element
        ? e.target.closest<HTMLAnchorElement>(".home-overview a")
        : null;
    if (
      !link ||
      link.origin !== location.origin ||
      link.pathname === location.pathname ||
      e.metaKey ||
      e.ctrlKey
    )
      return;
    try {
      sessionStorage.setItem(
        "return-item",
        JSON.stringify([
          location.pathname,
          link.href,
          link.getBoundingClientRect().top,
        ]),
      );
    } catch {}
  },
  true,
);
let back = false;
window.addEventListener("popstate", () => {
  back = true;
});
document.addEventListener("swup:visit:end", () => {
  if (!back) return;
  back = false;
  try {
    const [path, url, top] = JSON.parse(
      sessionStorage.getItem("return-item") || "[]",
    );
    if (location.pathname !== path) return;
    const link = Array.from(
      document.querySelectorAll<HTMLAnchorElement>(".home-overview a"),
    ).find((a) => a.href === url);
    if (!link) return;
    if (link.closest('[data-extra="yes"]'))
      document
        .querySelector(".home-project-break")
        ?.setAttribute("aria-expanded", "true");
    requestAnimationFrame(() =>
      window.scrollBy({
        top: link.getBoundingClientRect().top - top,
        behavior: "instant",
      }),
    );
  } catch {}
});
document.addEventListener("click", (e) => {
  const b =
    e.target instanceof Element
      ? e.target.closest<HTMLButtonElement>(".hidden-pet")
      : null;
  if (b)
    b.setAttribute(
      "aria-pressed",
      String(b.getAttribute("aria-pressed") !== "true"),
    );
});
