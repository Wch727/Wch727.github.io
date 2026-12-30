type Translate = (zh: string, en: string) => string;
export function traceArt(
  id: number,
  rows: number[][],
  step: number,
  t: Translate,
) {
  const [, a, b, c, d, e, f, g] = rows[step];
  const teal = "#2a559a",
    red = "#aa4128",
    ink = "#1d3357";
  let lines = "",
    marks = "",
    note = "";
  const edge = (x: number, y: number, u: number, v: number, on = false) =>
    (lines +=
      '<path d="M' +
      x +
      " " +
      y +
      "L" +
      u +
      " " +
      v +
      '" stroke="' +
      (on ? red : "#8aaba8") +
      '" stroke-width="' +
      (on ? 4 : 2) +
      '"/>');
  const label = (x: number, y: number, s: number | string, on = false) =>
    (marks +=
      '<text text-anchor="middle" x="' +
      x +
      '" y="' +
      (y + 6) +
      '" fill="' +
      (on ? red : ink) +
      '" font-size="19">' +
      s +
      "</text>");
  const node = (x: number, y: number, s: number | string, on = false) => {
    marks +=
      '<circle cx="' +
      x +
      '" cy="' +
      y +
      '" r="19" fill="#fff" stroke="' +
      (on ? red : teal) +
      '" stroke-width="2"/>';
    label(x, y, s, on);
  };
  if (id === 0) {
    // Lay out the actual auxiliary forest in order, before each rotation.
    const children = rows[step].slice(3),
      xy = new Map<number, number[]>();
    let j = 0;
    function visit(p: number, h: number) {
      if (!p) return;
      const left = children[2 * p - 2],
        right = children[2 * p - 1];
      visit(left, h + 1);
      const x = 65 + 117 * j++,
        y = 26 + h * 45;
      xy.set(p, [x, y]);
      node(x, y, p, p === a || p === b);
      visit(right, h + 1);
      for (const q of [left, right])
        if (q) edge(x, y, xy.get(q)![0], xy.get(q)![1], p === b && q === a);
    }
    for (let p = 1; p <= 5; p++) if (!children.includes(p)) visit(p, 0);
    note = t(
      "旋转前的辅助树。红边上的子节点将向上旋转。",
      "Auxiliary trees before rotation. The child on the red edge will move up.",
    );
  } else if (id === 1) {
    const joins = [
      [1, 2],
      [3, 4],
      [4, 1],
    ];
    joins.forEach(([u, v], i) => {
      const x = 100 + i * 200;
      label(x, 48, u + " ↔ " + v, i < a);
      if (i < a) edge(x - 68, 79, x + 68, 79, true);
    });
    const groups = [
      ["1", "2", "3", "4", "5"],
      ["1,2", "3", "4", "5"],
      ["1,2", "3,4", "5"],
      ["1,2,3,4", "5"],
    ][a];
    groups.forEach((s, i) =>
      label(((i + 0.5) * 600) / groups.length, 157, "{" + s + "}"),
    );
    note = t(
      "上方是合并栈，红线标出有效操作。下方是完成这一步后的连通分量。",
      "Underlined merges remain on the stack. Sets show the components after this operation.",
    );
  } else if (id === 2) {
    const counts = [0, 0, 0, 0];
    for (const [, , l, r, pos] of rows.slice(0, step))
      if (l === r) counts[pos - 1]++;
    function walk(l: number, r: number, x: number, y: number) {
      const active = b === l && c === r;
      label(x, y, l === r ? l : "[" + l + ", " + r + "]", active);
      if (l === r) {
        label(x, 205, "× " + counts[l - 1], l === d);
        return;
      }
      const m = (l + r) >> 1,
        dx = (r - l + 1) * 37;
      for (const k of [-1, 1]) {
        const u = x + k * dx;
        edge(
          x,
          y + 14,
          u,
          y + 48,
          (k < 0 ? d <= m : d > m) && l <= d && d <= r,
        );
        walk(k < 0 ? l : m + 1, k < 0 ? m : r, u, y + 64);
      }
    }
    walk(1, 4, 300, 24);
    note = t(
      "插入 " + d + "。红色为复制路径和当前区间，底部计数只含已完成的插入。",
      "Insert " +
        d +
        ". Red marks the copy path and current interval. Counts exclude the pending insert.",
    );
  } else if (id === 3) {
    for (let j = 0; j < 5; j++) node(76 + j * 112, 44, j, a <= j && j < b);
    const mid = (a + b) >> 1;
    edge(52 + a * 112, 91, 100 + (b - 1) * 112, 91, true);
    label(300, 135, "[" + a + ", " + b + ")", true);
    if (b - a > 1)
      label(
        300,
        184,
        "[" + a + ", " + mid + ")   +   [" + mid + ", " + b + ")",
      );
    note = t(
      "红色是本次递归处理的下标。右端点不在区间里。",
      "Red indices belong to the active half-open interval.",
    );
  } else if (id === 4) {
    const xy = [
      [0, 0],
      [54, 102],
      [175, 52],
      [285, 52],
      [175, 152],
      [285, 152],
      [395, 152],
      [395, 52],
      [505, 52],
    ];
    for (let j = 1; j <= 8; j++) {
      const [x, y] = xy[j],
        p = [0, 0, 1, 2, 1, 4, 5, 3, 7][j];
      node(x, y, j === 1 ? "ε" : "  heshers"[j], b === j);
      if (p) edge(...(xy[p] as [number, number]), x, y, b === j);
    }
    Array.from("ushershe").forEach((s, j) =>
      label(110 + j * 54, 204, s, a === j),
    );
    note =
      t(
        "当前字符为红色。以它结尾的匹配数为 ",
        "Red marks the current character. Matches ending here: ",
      ) + d;
  } else if (id === 5) {
    for (const [v, y, cost] of [
      [2, 44, 4],
      [3, 176, 3],
    ]) {
      edge(64, 110, 300, y, v === 2 ? step === 1 : step === 0);
      edge(300, y, 536, 110, v === 2 ? step === 1 : step === 0);
      node(300, y, v);
      label(160, y, cost + " / unit");
    }
    node(64, 110, 1);
    node(536, 110, 4);
    label(300, 110, "+" + a + " × " + (step ? 4 : 3), true);
    note =
      t("红线为本轮增广路。累计流量 ", "Red shows the augmenting path. Flow ") +
      b +
      t("，总费用 ", " · total cost ") +
      c;
  } else if (id === 6) {
    for (const y of [58, 164]) {
      edge(192, y, 408, y);
      edge(192, y, 408, 222 - y, true);
    }
    label(104, 58, "u = " + d);
    label(104, 164, "v = " + e);
    label(496, 58, f, true);
    label(496, 164, g, true);
    label(495, 21, "a[" + (b + c) + "]");
    label(495, 203, "a[" + (b + c + a / 2) + "]");
    note = t(
      "v 已乘旋转因子。右侧是模意义下的 u + v 和 u − v。",
      "v already includes the twiddle factor. Outputs are u + v and u − v modulo the prime.",
    );
  } else {
    for (let j = 0; j <= 6; j++) {
      node(48 + 84 * j, 112, j, j === a || j === b);
      if (j <= a) label(48 + 84 * j, 172, j ? rows[j - 1][5] : 0, j === a);
    }
    const x = 48 + 84 * b,
      y = 48 + 84 * a;
    edge(x, 93, x, 47, true);
    edge(x, 47, y, 47, true);
    edge(y, 47, y, 93, true);
    note = t(
      "红线连接最优前驱 j 和当前状态 i。下方为已求出的 f 值。",
      "Red connects the chosen predecessor j to state i. Computed costs appear below.",
    );
  }
  return {
    svg:
      '<svg viewBox="0 0 600 235" aria-hidden="true" style="background:#f4f8ff;width:100%;font-family:monospace;border-radius:12px">' +
      lines +
      marks +
      "</svg>",
    note,
  };
}
