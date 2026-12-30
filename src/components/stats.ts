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
    "width:100%;background:#f4f8ff;border-radius:12px;margin:16px 0";
  const c = plot.getContext("2d")!,
    blue = "#26757b",
    red = "#c05a34";
  const seq = (n: number, f: (i: number) => number) =>
    Array.from({ length: n }, (_, i) => f(i));
  const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
  let seed = 727,
    heads = 0,
    tails = 0;
  param.style.width = "100%";
  result.setAttribute("aria-live", "polite");
  const controls = add("div");
  controls.style.cssText =
    "display:flex;flex-wrap:wrap;gap:8px 18px;margin:12px 0";
  const side=add("div"),stage=add("div")
  side.className="parameters"
  stage.className="plot"
  stage.append(plot,result)
  side.append(hint,param,controls,again)
  root.append(stage,side)
  const range = (name: string, value: number, min = 0, max = 100) => {
    const label = document.createElement("label"),
      input = document.createElement("input"),
      out = document.createElement("span");
    input.type = "range";
    input.min = String(min);
    input.max = String(max);
    input.value = String(value);
    out.textContent = String(value);
    input.oninput = () => {
      out.textContent = input.value;
      draw();
    };
    label.append(name + " ", input, " ", out);
    controls.append(label);
    return () => +input.value;
  };
  const action = (name: string, fn: () => void) => {
    const b = document.createElement("button");
    b.textContent = name;
    b.onclick = () => {
      fn();
      draw();
    };
    controls.append(b);
  };
  const rates =
    i === 0
      ? [90, 80, 40, 30].map((v, j) =>
          range(["Easy A", "Easy B", "Hard A", "Hard B"][j], v),
        )
      : [];
  const menu = document.createElement("select");
  const options: Record<number, string[]> = {
    2: [
      t("指数分布", "Exponential"),
      t("均匀分布", "Uniform"),
      t("两点分布", "Two-point"),
    ],
    3: [
      t("已知 σ · z 区间", "Known σ · z"),
      t("未知 σ · t 区间", "Unknown σ · t"),
    ],
    4: [t("不校正", "Unadjusted"), "Bonferroni", "Benjamini–Hochberg"],
  };
  if (options[i]) {
    for (const name of options[i]) menu.add(new Option(name));
    menu.setAttribute("aria-label", t("实验设置", "Experiment setting"));
    menu.onchange = draw;
    controls.append(menu);
  }
  const weight =
    i === 2
      ? range(t("两点分布中 P(X=2) %", "Two-point P(X=2) %"), 25, 1, 99)
      : () => 0;
  if (i === 5) {
    action(t("再来一次正面", "Add heads"), () => heads++);
    action(t("再来一次反面", "Add tails"), () => tails++);
    action(t("回到前十次", "Reset extra tosses"), () => {
      heads = tails = 0;
    });
  }
  const noise =
    i === 6
      ? range(t("噪声标准差 × 100", "Noise SD × 100"), 30, 0, 65)
      : () => 0;
  const repeats =
    i === 6 ? range(t("训练次数", "Training runs"), 100, 10, 300) : () => 0;
  const samples =
    i === 6 ? range(t("训练样本", "Sample size"), 96, 96, 300) : () => 0;
  let omit = -1;
  if (i === 1)
    action(
      t("移除最右边的点 / 还原", "Toggle rightmost point"),
      () => (omit = omit === -1 ? 1 : -1),
    );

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
        t("每组样本量", "Sample size"),
        t("置信水平 (%) · 正态总体，n = 10", "Confidence (%) · Normal, n = 10"),
        t("独立检验数量", "Independent tests"),
        t("前十次抛硬币中的正面次数", "Heads in first ten tosses"),
        t("直方图回归分箱数", "Regression bins"),
      ][i] +
      "　" +
      n;
    param.setAttribute("aria-label", hint.textContent);
    again.hidden = ![2, 3, 4, 6].includes(i);
    if (i === 0) {
      const [ea, eb, ha, hb] = rates.map((f) => f());
      const a = (ea * n + ha * (100 - n)) / 100,
        b = (eb * (100 - n) + hb * n) / 100;
      [ea, eb, ha, hb, a, b].forEach((v, j) => {
        bar(145, 14 + j * 46, v * 4.6, 29, j % 2 ? red : blue);
        text(
          ["Easy A", "Easy B", "Hard A", "Hard B", "Total A", "Total B"][j],
          28,
          36 + j * 46,
        );
        text(v + "%", 155 + v * 4.6, 36 + j * 46);
      });
      const flip = (ea - eb) * (a - b) < 0 && (ha - hb) * (a - b) < 0;
      result.textContent =
        t(
          "简单题、难题、总体的 A − B 分别为 ",
          "A − B for easy, hard and pooled tasks: ",
        ) +
        [ea - eb, ha - hb, +(a - b).toFixed(2)].join(" / ") +
        " pp" +
        (flip ? t(" · 合并后方向反转", " · Reversal after pooling") : "");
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
      if (omit !== -1) {
        const k = x.indexOf(Math.max(...x));
        x.splice(k, 1);
        y.splice(k, 1);
      }
      const mx = sum(x) / x.length,
        my = sum(y) / x.length;
      const xx = sum(x.map((v) => (v - mx) ** 2)),
        yy = sum(y.map((v) => (v - my) ** 2)),
        xy = sum(x.map((v, k) => (v - mx) * (y[k] - my)));
      const slope = xy / xx;
      if (xx)
        for (let j = 0; j < 21; j++)
          bar(30 + j * 32, 270 - 18 * (my + (j - mx) * slope), 17, 2, red);
      x.forEach((v, j) => dot(30 + 32 * v, 270 - 18 * y[j]));
      result.textContent =
        "n = " +
        x.length +
        "　x̄ = " +
        mx.toFixed(2) +
        "　ȳ = " +
        my.toFixed(2) +
        (xx
          ? "　r = " +
            (xy / Math.sqrt(xx * yy)).toFixed(3) +
            "　β₁ = " +
            slope.toFixed(3)
          : t(
              "　x 没有变化，斜率无法估计。",
              "　Constant x. Slope is undefined.",
            ));
    } else if (i === 2) {
      const mode = menu.selectedIndex,
        w = weight() / 100,
        mu = mode === 2 ? 2 * w : 1;
      controls.querySelector("label")!.hidden = mode !== 2;
      const sd = [1, Math.sqrt(1 / 3), 2 * Math.sqrt(w * (1 - w))][mode];
      const sample = () =>
        mode === 2
          ? rnd() < w
            ? 2
            : 0
          : mode === 1
            ? 2 * rnd()
            : -Math.log(1 - rnd());
      const counts = Array(60).fill(0);
      for (let j = 0; j < 3000; j++) {
        const k = Math.floor((sum(seq(n, sample)) / n) * 20);
        if (k < 60) counts[k]++;
      }
      counts.forEach((v, j) =>
        bar(j * 12, 270, 10, (-240 * v) / Math.max(...counts)),
      );
      bar(mu * 240, 10, 2, 260, red);
      text("0", 4, 294);
      text("μ = " + mu.toFixed(2), Math.max(30, mu * 240), 294);
      text("3", 694, 294);
      result.textContent =
        t(
          "3000 组均值，图中只画 [0, 3)。标准误 ",
          "3,000 means, clipped to [0, 3). Standard error ",
        ) + (sd / Math.sqrt(n)).toFixed(3);
    } else if (i === 3) {
      const known = menu.selectedIndex === 0;
      const critical = n === 90 ? 1.644854 : n === 95 ? 1.959964 : 2.575829;
      const normal = () =>
        Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());
      let ok = 0;
      bar(0, 150, 720, 1);
      for (let j = 0; j < 100; j++) {
        const d = normal(),
          sd = Math.sqrt(sum(seq(9, () => normal() ** 2)) / 9);
        const z = known
          ? critical
          : sd * [1.833113, 2.262157, 3.249836][+param.value];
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
      const bh = p
        .slice()
        .sort((a, b) => a - b)
        .reduce((last, x, j) => (x <= (0.05 * (j + 1)) / n ? x : last), -1);
      const cutoff = [0.05, 0.05 / n, bh][menu.selectedIndex];
      p.forEach((v, j) =>
        dot(
          (j % 20) * 34 + 28,
          Math.floor(j / 20) * 27 + 22,
          v <= cutoff ? red : blue,
        ),
      );
      result.textContent =
        t("原假设全为真。误报 ", "All nulls true. False positives ") +
        p.filter((v) => v <= cutoff).length +
        t("，未校正时至少一次误报概率 ", " · Unadjusted P(any) ") +
        (100 * (1 - 0.95 ** n)).toFixed(1) +
        "%";
    } else if (i === 5) {
      const h = n + heads,
        k = 10 - n + tails;
      const log = seq(
        201,
        (j) =>
          (h ? h * Math.log(j / 200) : 0) + (k ? k * Math.log1p(-j / 200) : 0),
      );
      const peak = Math.max(...log);
      const y = log.map((v) => Math.exp(v - peak));
      y.forEach((v, j) =>
        bar(10 + 3.45 * j, 264, 3, (-240 * v) / Math.max(...y)),
      );
      text("0", 8, 291);
      text("1", 695, 291);
      result.textContent =
        "Beta(1, 1) → Beta(" +
        (h + 1) +
        ", " +
        (k + 1) +
        ")　E[p] = " +
        ((h + 1) / (h + k + 2)).toFixed(3);
    } else {
      const m = samples(),
        runs = repeats(),
        sigma = noise() / 100;
      const truth = (x: number) => Math.sin(2 * Math.PI * x);
      const bins = seq(m, (j) => Math.floor((n * (j + 0.5)) / m)),
        counts = seq(n, () => 0);
      bins.forEach((b) => counts[b]++);
      const mean = seq(n, () => 0),
        second = seq(n, () => 0);
      let last: number[] = [];
      for (let r = 0; r < runs; r++) {
        last = seq(n, () => 0);
        bins.forEach((b, j) => {
          const y =
            truth((j + 0.5) / m) + sigma * Math.sqrt(12) * (rnd() - 0.5);
          last[b] += y / counts[b];
          if (!r) dot(10 + (700 * (j + 0.5)) / m, 150 - y * 63, "#96b7ae");
        });
        last.forEach((y, b) => {
          mean[b] += y / runs;
          second[b] += (y * y) / runs;
        });
        if (!r)
          for (let j = 0; j < 480; j++)
            bar(
              10 + (700 * j) / 480,
              150 - last[Math.floor((n * (j + 0.5)) / 480)] * 63,
              2,
              4,
              red,
            );
      }
      let bias = 0,
        variance = 0;
      for (let j = 0; j < 480; j++) {
        const x = (j + 0.5) / 480,
          b = Math.floor(n * x);
        bias += (mean[b] - truth(x)) ** 2 / 480;
        variance += Math.max(0, second[b] - mean[b] ** 2) / 480;
        bar(10 + 700 * x, 150 - truth(x) * 63, 2, 3, "#242e3a");
        bar(10 + 700 * x, 150 - mean[b] * 63, 2, 4);
      }
      result.textContent =
        t(
          "黑线为真值，红线为第一次拟合，青线为平均预测。估计测试误差 ",
          "Black: truth. Red: first fit. Teal: mean fit. Estimated test MSE ",
        ) +
        (bias + variance + sigma ** 2).toFixed(4) +
        " ≈ " +
        t("偏差² ", "bias² ") +
        bias.toFixed(4) +
        t(" + 方差 ", " + variance ") +
        variance.toFixed(4) +
        t(" + 噪声 ", " + noise ") +
        (sigma ** 2).toFixed(4);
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
