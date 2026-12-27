export function station(
  root: HTMLElement,
  t: (a: string, b: string) => string,
) {
  const add = <K extends keyof HTMLElementTagNameMap>(tag: K) =>
    root.appendChild(document.createElement(tag));
  const i = Number(root.dataset.index);
  const hint = add("p"),
    plot = add("canvas"),
    param = add("input"),
    again = add("button"),
    result = add("p");
  param.type = "range";
  again.textContent = t("重新抽样", "Resample");
  plot.width = 720;
  plot.height = 300;
  plot.style.cssText =
    "width:100%;background:#f6f4eb;border-radius:12px;margin:16px 0";
  const c = plot.getContext("2d")!,
    blue = "#26757b",
    red = "#c05a34";
  const seq = (n: number, f: (i: number) => number) =>
    Array.from({ length: n }, (_, i) => f(i));
  const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
  let seed = 727;
  function draw() {
    let r = seed;
    const rnd = () =>
      (r = (Math.imul(1664525, r) + 1013904223) >>> 0) / 4294967296;
    const bar = (x: number, y: number, w: number, h: number, color = blue) => {
      c.fillStyle = color;
      c.fillRect(x, y, w, h);
    };
    const dot = (x: number, y: number, color = blue) => {
      c.beginPath();
      c.arc(x, y, 6, 0, 7);
      c.fillStyle = color;
      c.fill();
    };
    const text = (s: string, x: number, y: number) => {
      c.fillStyle = "#244455";
      c.font = "20px system-ui";
      c.fillText(s, x, y);
    };
    c.clearRect(0, 0, 720, 300);
    const n = i === 3 ? [90, 95, 99][+param.value] : +param.value;
    hint.textContent =
      [
        t(
          "A 的简单题占比，B 与之互补 (%)",
          "Easy tasks for A, complementary share for B (%)",
        ),
        "I / II / III / IV",
        t("每组样本量 · 指数总体", "Sample size · exponential population"),
        t("置信水平 (%) · 已知 σ = 1", "Confidence (%) · known σ = 1"),
        t("独立检验数量", "Independent tests"),
        t("十次抛硬币中的正面次数", "Heads in ten tosses"),
        t("直方图回归分箱数", "Regression bins"),
      ][i] +
      "　" +
      n;
    param.setAttribute("aria-label", hint.textContent);
    again.hidden = ![2, 3, 4, 6].includes(i);
    if (i === 0) {
      const a = 40 + 0.5 * n,
        b = 80 - 0.5 * n;
      [90, 80, 40, 30, a, b].forEach((v, j) => {
        bar(145, 14 + j * 46, v * 5, 29, j % 2 ? red : blue);
        text(
          ["Easy A", "Easy B", "Hard A", "Hard B", "Total A", "Total B"][j],
          28,
          36 + j * 46,
        );
        text(v + "%", 155 + v * 5, 36 + j * 46);
      });
      result.textContent =
        t(
          "分组后 A 都高 10 个百分点。合并后 A − B = ",
          "Within both groups A leads by 10 points. Overall A − B = ",
        ) +
        (a - b) +
        " pp";
    } else if (i === 1) {
      const x =
        n === 4
          ? [8, 8, 8, 8, 8, 8, 8, 19, 8, 8, 8]
          : [10, 8, 13, 9, 11, 14, 6, 4, 12, 7, 5];
      const y = [
        [8.04, 6.95, 7.58, 8.81, 8.33, 9.96, 7.24, 4.26, 10.84, 4.82, 5.68],
        [9.14, 8.14, 8.74, 8.77, 9.26, 8.1, 6.13, 3.1, 9.13, 7.26, 4.74],
        [7.46, 6.77, 12.74, 7.11, 7.81, 8.84, 6.08, 5.39, 8.15, 6.42, 5.73],
        [6.58, 5.76, 7.71, 8.84, 8.47, 7.04, 5.25, 12.5, 5.56, 7.91, 6.89],
      ][n - 1];
      for (let j = 0; j < 21; j++)
        bar(30 + j * 32, 270 - 18 * (3 + j * 0.5), 17, 2, red);
      x.forEach((v, j) => dot(30 + 32 * v, 270 - 18 * y[j]));
      result.textContent = "x̄ = 9　ȳ ≈ 7.50　r ≈ 0.816　ŷ ≈ 3 + 0.5x";
    } else if (i === 2) {
      const counts = Array(60).fill(0);
      for (let j = 0; j < 3000; j++) {
        const k = Math.floor(
          (sum(seq(n, () => -Math.log(1 - rnd()))) / n) * 20,
        );
        if (k < 60) counts[k]++;
      }
      counts.forEach((v, j) =>
        bar(j * 12, 270, 10, (-240 * v) / Math.max(...counts)),
      );
      bar(240, 10, 2, 260, red);
      text("0", 4, 294);
      text("μ = 1", 240, 294);
      text("3", 694, 294);
      result.textContent =
        t(
          "3000 组均值，图中只画 [0, 3)。标准误 ",
          "3,000 means, clipped to [0, 3). Standard error ",
        ) + (1 / Math.sqrt(n)).toFixed(3);
    } else if (i === 3) {
      const z = n === 90 ? 1.644854 : n === 95 ? 1.959964 : 2.575829;
      let ok = 0;
      bar(0, 150, 720, 1);
      for (let j = 0; j < 100; j++) {
        const d =
          Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(6.2831853 * rnd());
        if (Math.abs(d) <= z) ok++;
        bar(
          j * 7 + 10,
          150 + (d - z) * 23,
          4,
          z * 46,
          Math.abs(d) <= z ? blue : red,
        );
      }
      result.textContent =
        t("覆盖真实均值的区间 ", "Intervals covering μ ") + ok + " / 100";
    } else if (i === 4) {
      const p = seq(n, rnd);
      p.forEach((v, j) =>
        dot(
          (j % 20) * 34 + 28,
          Math.floor(j / 20) * 27 + 22,
          v < 0.05 ? red : blue,
        ),
      );
      result.textContent =
        t("原假设全为真。误报 ", "All nulls true. False positives ") +
        p.filter((v) => v < 0.05).length +
        t("，至少一次误报概率 ", " · P(any) ") +
        (100 * (1 - 0.95 ** n)).toFixed(1) +
        "%";
    } else if (i === 5) {
      const y = seq(201, (j) => (j / 200) ** n * (1 - j / 200) ** (10 - n));
      y.forEach((v, j) =>
        bar(10 + 3.45 * j, 264, 3, (-240 * v) / Math.max(...y)),
      );
      text("0", 8, 291);
      text("1", 695, 291);
      result.textContent =
        "Beta(1, 1) → Beta(" +
        (n + 1) +
        ", " +
        (11 - n) +
        ")　E[p] = " +
        ((n + 1) / 12).toFixed(3);
    } else {
      const truth = (x: number) => Math.sin(6.28 * x),
        train = seq(96, (j) => truth((j + 0.5) / 96) + rnd() - 0.5);
      const fit = (x: number) => {
        const k = Math.floor(n * x),
          ys = train.filter((_, j) => Math.floor(((j + 0.5) / 96) * n) === k);
        return sum(ys) / ys.length;
      };
      train.forEach((v, j) => dot(10 + j * 7.2, 150 - v * 85));
      const err =
        sum(
          seq(480, (j) => {
            const x = (j + 0.5) / 480;
            bar(10 + j * 1.44, 150 - fit(x) * 85, 2, 4, red);
            return (fit(x) - truth(x)) ** 2;
          }),
        ) / 480;
      result.textContent =
        t(
          "训练误差 / 对真实正弦曲线的均方误差 ",
          "Training / noiseless sine MSE ",
        ) +
        (sum(train.map((v, j) => (v - fit((j + 0.5) / 96)) ** 2)) / 96).toFixed(
          3,
        ) +
        " / " +
        err.toFixed(3);
    }
  }
  {
    param.min = i === 5 ? "0" : "1";
    param.max = String([99, 4, 100, 99, 200, 10, 96][i]);
    if (i === 3) {
      param.min = "0";
      param.max = "2";
    }
    param.value = String([10, 1, 4, 1, 100, 7, 10][i]);
    draw();
  }
  param.oninput = () => {
    draw();
  };
  again.onclick = () => {
    seed++;
    draw();
  };
}
