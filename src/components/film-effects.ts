class FilmScene extends HTMLElement {
  cleanup?: () => void;
  disconnectedCallback() {
    this.cleanup?.();
  }
  connectedCallback() {
    const scene = this.dataset.scene!;
    const canvas = this.querySelector("canvas")!;
    const ctx = canvas.getContext("2d")!;
    const button = this.querySelector("button");
    const range = this.querySelector("input");
    const original = button?.textContent;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const events = new AbortController();
    const opts = { signal: events.signal };
    let x = 0.75,
      y = 0.47,
      start = -10000,
      frame = 0,
      visible = false,
      active = false;
    let rings: { x: number; y: number; time: number }[] = [];
    const rand = (n: number) => Math.abs(Math.sin(n * 78.233) * 43758.5453) % 1;
    const draw = (now: number) => {
      frame = 0;
      if (!visible) return;
      const w = this.clientWidth,
        h = this.clientHeight;
      const t = reduced.matches ? 0 : now / 1000;
      const age = (now - start) / 1000;
      const night = Number(range?.value || 0) / 100;
      ctx.clearRect(0, 0, w, h);
      const dot = (a: number, b: number, r: number, color: string) => {
        ctx.beginPath();
        ctx.arc(a, b, r, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
      };
      const glow = (a: number, b: number, r: number, color: string) => {
        const gradient = ctx.createRadialGradient(a, b, 0, a, b, r);
        gradient.addColorStop(0, color);
        gradient.addColorStop(1, "transparent");
        ctx.fillStyle = gradient;
        ctx.fillRect(a - r, b - r, r * 2, r * 2);
      };
      const orbit = (a: number, b: number, r: number, color: string) => {
        ctx.beginPath();
        ctx.ellipse(a, b, r, r * 0.34, 0, 0, Math.PI * 2);
        ctx.strokeStyle = color;
        ctx.stroke();
      };
      let loop = false;
      switch (scene) {
        case "your-name":
          this.style.setProperty("--night", String(night));
          for (let i = 1; i < 260; i++)
            dot(
              w * rand(i),
              h * 0.46 * rand(i + 520),
              rand(i + 90) * 1.3,
              "rgba(255,255,255," +
                night * (0.7 + 0.3 * Math.sin(i + t * 2)) +
                ")",
            );
          loop = night > 0;
          break;
        case "weathering":
          if (active) {
            ctx.globalCompositeOperation = "screen";
            glow(w * 0.78, h * 0.22, w * 0.4, "#ffdf93");
            ctx.globalCompositeOperation = "source-over";
          } else {
            ctx.strokeStyle = "#d6ecff88";
            ctx.beginPath();
            for (let i = 1; i < 180; i++) {
              const a = w * rand(i),
                b = ((rand(i + 300) + t * (0.8 + rand(i + 400))) % 1) * h;
              ctx.moveTo(a, b);
              ctx.lineTo(a - 4, b + 18);
            }
            ctx.stroke();
            loop = true;
          }
          break;
        case "five-centimeters":
          if (age < 4.6) {
            const phase = reduced.matches
              ? 0.5
              : Math.min(1, Math.max(0, (age - 0.6) / 3.4));
            const left = w * (1 - 2.5 * phase);
            for (let j = 0; j < 3; j++) {
              const a = left + j * w * 0.5;
              ctx.fillStyle = "#e2d7ca";
              ctx.fillRect(a, h * 0.55, w * 0.495, h * 0.31);
              ctx.fillStyle = "#a14555";
              ctx.fillRect(a, h * 0.78, w * 0.495, h * 0.035);
              for (let k = 0; k < 5; k++) {
                ctx.fillStyle = "#475568";
                ctx.fillRect(
                  a + w * (0.02 + k * 0.095),
                  h * 0.59,
                  w * 0.078,
                  h * 0.13,
                );
                ctx.fillStyle = "#ffdc93";
                ctx.fillRect(
                  a + w * (0.02 + k * 0.095),
                  h * 0.59,
                  w * 0.078,
                  h * 0.018,
                );
              }
            }
            ctx.save();
            ctx.translate(w * 0.93, h * 0.84);
            ctx.rotate(
              reduced.matches
                ? 0
                : Math.max(0, 1 - Math.min(age, 4.6 - age) / 0.6) * 1.2,
            );
            for (let i = 0; i < 20; i++) {
              ctx.fillStyle = i % 2 ? "#212735" : "#ffd354";
              ctx.fillRect(-i * w * 0.032, 0, w * 0.032 + 1, 7);
            }
            ctx.restore();
            loop = true;
          }
          for (let i = 1; i < 46; i++) {
            ctx.save();
            ctx.translate(
              w * ((rand(i) + t * 0.06) % 1),
              h * ((rand(i + 71) + t * 0.1) % 1),
            );
            ctx.rotate(t + i);
            ctx.scale(1, 0.48);
            dot(0, 0, 2 + rand(i + 22) * 5, "#ffdfebdd");
            ctx.restore();
          }
          loop = true;
          break;
        case "garden":
          rings = rings.filter((r) => now - r.time < 1750);
          for (const r of rings) {
            const p = reduced.matches ? 0.45 : (now - r.time) / 1750;
            for (const offset of [0, 14, 29])
              orbit(
                r.x * w,
                r.y * h,
                Math.max(0, 150 * p - offset),
                "rgba(234,255,238," + (1 - p) + ")",
              );
          }
          loop = rings.length > 0;
          break;
        case "fireflies":
          ctx.globalCompositeOperation = "screen";
          for (let i = 1; i < 66; i++) {
            const gather = active && i % 3 !== 0;
            const a =
              w * (gather ? x + 0.13 * Math.cos(i + t * 0.37) : rand(i)) +
              17 * Math.sin(i + t);
            const b =
              h * (gather ? y + 0.18 * Math.sin(i + t * 0.54) : rand(i + 90)) +
              13 * Math.cos(t * 0.8 + i);
            const r = 1.6 + Math.sin(t * 1.8 + i);
            glow(a, b, r * 10, "#b9f96b88");
            dot(a, b, r, "#ffffad");
          }
          ctx.globalCompositeOperation = "source-over";
          loop = true;
          break;
        case "spy-family":
          if (!active) {
            ctx.fillStyle = "#ffc7ca";
            ctx.font = "15px monospace";
            for (let i = 1; i < 12; i++)
              ctx.fillText(
                (rand(i) * 1e14).toString(16).slice(0, 11).toUpperCase(),
                w * 0.61,
                h * 0.23 + i * h * 0.05,
              );
          }
          break;
        case "sao":
          ctx.save();
          ctx.translate(w * 0.74, h * 0.44);
          for (let i = 1; i < 9; i++) {
            ctx.setLineDash([i * 6, 5, 2, 8]);
            ctx.lineDashOffset = t * i * 9;
            orbit(
              0,
              (i - 4) * (active ? 15 : 3),
              w * (0.03 + i * 0.021),
              active ? "#baffff" : "#94ccee99",
            );
          }
          if (active) glow(0, 0, w * 0.16, "#97ffff");
          ctx.restore();
          loop = active;
          break;
        case "nailoong":
          for (let i = 1; i < 15; i++) {
            const a = w * rand(i),
              b = h * ((rand(i + 20) + 1 - ((t * 0.035) % 1)) % 1),
              r = 12 + rand(i + 70) * 36;
            if (age < 1 && Math.hypot(a - x * w, b - y * h) < r + 20) continue;
            dot(a, b, r, "#fff5cd66");
            ctx.strokeStyle = "#fff6cc";
            ctx.stroke();
            dot(a - r * 0.3, b - r * 0.45, r * 0.16, "white");
          }
          if (age < 0.65)
            for (let i = 0; i < 12; i++) {
              const r = reduced.matches ? 45 : age * 136;
              dot(
                x * w + r * Math.cos(i * 0.524),
                y * h + r * Math.sin(i * 0.524),
                5,
                "white",
              );
            }
          loop = true;
      }
      if (loop && !reduced.matches) refresh();
    };
    function refresh() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    const activate = () => {
      active = !active;
      start = performance.now();
      this.classList.toggle("active", active);
      if (button?.dataset.alt)
        button.textContent = active ? button.dataset.alt : original!;
      if (scene === "garden")
        rings = [...rings.slice(-8), { x, y, time: start }];
      if (reduced.matches) setTimeout(refresh, 4700);
      refresh();
    };
    const locate = (event: PointerEvent) => {
      const rect = this.getBoundingClientRect();
      x = (event.clientX - rect.left) / rect.width;
      y = (event.clientY - rect.top) / rect.height;
      this.style.setProperty("--px", x * 100 + "%");
      this.style.setProperty("--py", y * 100 + "%");
    };
    this.addEventListener(
      "pointermove",
      (e) => {
        if (
          button?.contains(e.target as Node) ||
          !["mist", "garden", "fireflies"].includes(scene)
        )
          return;
        locate(e);
        if (scene === "garden" && performance.now() - start > 145) activate();
        if (scene === "fireflies") {
          active = true;
          refresh();
        }
      },
      opts,
    );
    this.addEventListener(
      "pointerdown",
      (e) => {
        if (range || button?.contains(e.target as Node)) return;
        locate(e);
        activate();
      },
      opts,
    );
    button?.addEventListener("click", activate, opts);
    range?.addEventListener("input", refresh, opts);
    const resize = new ResizeObserver(() => {
      const scale = Math.min(devicePixelRatio, 2);
      canvas.width = this.clientWidth * scale;
      canvas.height = this.clientHeight * scale;
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      refresh();
    });
    resize.observe(this);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      refresh();
    });
    observer.observe(this);
    this.cleanup = () => {
      events.abort();
      observer.disconnect();
      resize.disconnect();
      cancelAnimationFrame(frame);
      visible = false;
    };
  }
}
if (!customElements.get("film-scene"))
  customElements.define("film-scene", FilmScene);
