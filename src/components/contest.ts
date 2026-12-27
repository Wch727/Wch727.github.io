import traces from "../data/traces.json";
export function contest(
  box: HTMLElement,
  out: HTMLOutputElement,
  t: Translate,
) {
  box.classList.add("contest");
  const add = <K extends keyof HTMLElementTagNameMap>(
    tag: K,
    s: string,
    parent: HTMLElement = box,
  ) => {
    const e = document.createElement(tag);
    e.textContent = s;
    parent.append(e);
    return e;
  };
  const index = Number(box.parentElement!.dataset.demo);
  if (index < 3) {
    const items = [
      [
        "Dinic",
        "04-图论/网络流Dinic",
        "O(V²E)",
        t(
          "最大流 · 为什么允许撤回已经送出的流？",
          "Max flow · Why undo a previous assignment?",
        ),
      ],
      [
        "Beats",
        "02-数据结构/SegmentTreeBeats",
        "chmin + sum",
        t(
          "区间取小 · 何时可以一次更新整个节点？",
          "Range chmin · When can a node be updated in one step?",
        ),
      ],
      [
        "SAM",
        "03-字符串/后缀自动机SAM",
        "O(n)",
        t(
          "后缀自动机 · 一个字符带来了几个新子串？",
          "Suffix automaton · How many new substrings does a character add?",
        ),
      ],
    ];
    const nav = document.createElement("nav"),
      headline = add("strong", ""),
      param = add("label", ""),
      label = add("span", "", param),
      select = add("select", "", param);
    const art = add("div", ""),
      caption = add("b", ""),
      controls = add("div", "");
    const prev = add("button", "←", controls),
      slider = add("input", "", controls),
      num = add("span", "", controls),
      next = add("button", "→", controls);
    const note = add("p", ""),
      links = add("footer", "");
    const source = add("a", t("C++ 源码 ↗", "C++ source ↗"), links),
      tests = add("a", t("测试用例 ↗", "Tests ↗"), links);
    for (const a of [source, tests]) {
      a.target = "_blank";
      a.rel = "noopener noreferrer";
    }
    prev.setAttribute("aria-label", t("上一步", "Back"));
    next.setAttribute("aria-label", t("下一步", "Next"));
    slider.type = "range";
    slider.min = "0";
    slider.setAttribute("aria-label", t("算法步骤", "Step"));
    let frames: Frame[] = [],
      type = 0;
    const draw = () => {
      const i = Number(slider.value),
        frame = frames[i];
      art.innerHTML =
        '<svg viewBox="0 0 596 295" role="img" aria-label="' +
        items[type][0] +
        '">' +
        frame.art +
        "</svg>";
      caption.textContent = frame.heading;
      note.textContent = frame.note;
      num.textContent = i + 1 + " / " + frames.length;
      prev.disabled = i === 0;
      next.disabled = i === frames.length - 1;
      if (next.disabled) caption.textContent += "　✓ Accepted";
    };
    const reset = () => {
      frames =
        type === 0
          ? flow(t, +select.value)
          : type === 1
            ? beats(t, +select.value)
            : sam(t, select.value);
      slider.max = String(frames.length - 1);
      slider.value = type === 0 ? "1" : type === 2 ? "2" : "0";
      draw();
    };
    slider.oninput = draw;
    prev.onclick = () => {
      slider.stepDown();
      draw();
    };
    next.onclick = () => {
      slider.stepUp();
      draw();
    };
    select.onchange = reset;
    const buttons = items.map(([name], i) => {
      const b = add("button", name, nav);
      b.onclick = () => {
        type = i;
        buttons.forEach((x, j) =>
          x.setAttribute("aria-pressed", String(i === j)),
        );
        headline.textContent = items[i][3];
        label.textContent = [
          "cap(A → C)",
          "chmin(0, 7, x)  ·  x",
          t("输入串", "Input"),
        ][i];
        select.replaceChildren();
        for (const value of [
          ["1", "0"],
          ["7", "6", "5", "4", "3", "2", "1", "8"],
          ["abbaba", "banana", "ababab", "abbbbbbb"],
        ][i])
          select.add(new Option(value));
        const base =
          "https://github.com/Wch727/icpc-algorithm-template/blob/main/";
        source.href = base + items[i][1] + ".cpp";
        tests.href = base + "测试/" + items[i][1] + "_test.cpp";
        out.value =
          items[i][0] +
          "    /    " +
          items[i][2] +
          t("    ·    网页分步演示", "    ·    Interactive trace");
        reset();
      };
      return b;
    });
    buttons[index].click();
    return;
  }
  const panel = add("section", "");
  panel.style.cssText = "width:100%;min-width:0;overflow:hidden";
  add("strong", t("C++ 执行记录 · 固定输入", "C++ trace · fixed input"), panel);
  const example = add("pre", "", panel),
    code = add("pre", "", panel),
    step = add("input", "", panel),
    state = add("div", "", panel),
    link = add("a", "GitHub ↗", panel);
  step.style.width = "100%";
  step.type = "range";
  step.min = "0";
  step.setAttribute("aria-label", t("执行步骤", "Execution step"));

  example.style.cssText =
    "white-space:pre-wrap;overflow-wrap:anywhere;font:13px/1.6 monospace;padding:12px";
  code.style.cssText =
    "overflow:auto;font:13px/1.9 monospace;background:#162f38;color:#f8faf5;padding:12px";
  const show = () => {
    const v = traces[index - 3],
      [line, ...values] = v.rows[+step.value];
    example.textContent = v.main;
    code.replaceChildren();
    for (
      let i = Math.max(1, line - 3);
      i <= Math.min(v.lines.length, line + 3);
      i++
    ) {
      const row = add("div", i + "  " + v.lines[i - 1], code);
      if (i === line)
        row.style.cssText =
          "background:#33625e;color:#ffe6a3;width:max-content;min-width:100%";
    }
    state.textContent =
      +step.value +
      1 +
      " / " +
      v.rows.length +
      "　" +
      v.fields.map((k, i) => k + " = " + values[i]).join("　");
    link.href =
      "https://github.com/Wch727/icpc-algorithm-template/blob/main/" +
      v.file +
      "#L" +
      line;
  };
  {
    step.max = String(traces[index - 3].rows.length - 1);
    step.value = "0";
    show();
  }
  step.oninput = show;
}
type Translate = (zh: string, en: string) => string;
type Frame = { art: string; heading: string; note: string };
const ink = "#23484a",
  red = "#a73e2b",
  muted = "#839993";
function text(x: number, y: number, s: string, color = ink, size = 18) {
  return `<text x="${x}" y="${y}" fill="${color}" font-size="${size}" text-anchor="middle">${s}</text>`;
}
function line(
  x: number,
  y: number,
  u: number,
  v: number,
  color: string,
  width = 2,
  dash = false,
) {
  return `<path d="M${x} ${y} L${u} ${v}" stroke="${color}" stroke-width="${width}" ${dash ? 'stroke-dasharray="5 5"' : ""}/>`;
}
function rect(x: number, y: number, w: number, h: number, color: string) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${color}"/>`;
}
export function flow(t: Translate, cap: number) {
  const frames: Frame[] = [],
    xy = [
      [46, 140],
      [191, 58],
      [191, 222],
      [405, 58],
      [405, 222],
      [550, 140],
    ];
  const edges = [
    [0, 1, 1],
    [0, 2, 1],
    [1, 3, cap],
    [1, 4, 1],
    [2, 3, 1],
    [3, 5, 1],
    [4, 5, 1],
  ];
  const adj = xy.map(() => [] as number[]),
    to: number[] = [],
    r: number[] = [];
  edges.forEach(([u, v, c], i) => {
    adj[u].push(i * 2);
    adj[v].push(i * 2 + 1);
    to.push(v, u);
    r.push(c, 0);
  });
  const names = "SABCDT",
    level: number[] = [],
    path: number[] = [];
  let total = 0,
    phase = 0;
  const record = (heading: string, note: string, final = false) => {
    let art = "";
    edges.forEach(([u, v, c], i) => {
      const rev = path.includes(i * 2 + 1),
        active = rev || path.includes(i * 2);
      const cut = final && level[u] >= 0 && level[v] < 0 && c > 0;
      const [x, y] = xy[rev ? v : u],
        [a, b] = xy[rev ? u : v];
      const color = active || cut ? red : r[i * 2 + 1] ? ink : muted;
      const theta = Math.atan2(b - y, a - x),
        X = a - 24 * Math.cos(theta),
        Y = b - 24 * Math.sin(theta);
      art += line(x, y, X, Y, color, active || cut ? 4 : 2, rev || !c);
      for (const d of [-0.5, 0.5])
        art += line(
          X,
          Y,
          X - 12 * Math.cos(theta + d),
          Y - 12 * Math.sin(theta + d),
          color,
          3,
        );
      const ratio = i === 3 || i === 4 ? 0.32 : 0.5,
        lx = x + (a - x) * ratio,
        ly = y + (b - y) * ratio;
      art +=
        rect(lx - 20, ly - 12, 40, 24, "#faf6e9") +
        text(lx, ly + 6, r[i * 2 + 1] + "/" + c, color);
    });
    xy.forEach(([x, y], i) => {
      const on = final
        ? level[i] >= 0
        : path.some((e) => to[e] === i || to[e ^ 1] === i);
      art +=
        `<circle cx="${x}" cy="${y}" r="21" stroke="${on ? red : ink}" stroke-width="2" fill="${on ? red : "#fffdf5"}"/>` +
        text(x, y + 6, names[i], on ? "white" : ink, 19) +
        text(x, y + 42, "d = " + (level[i] < 0 ? "∞" : level[i]), ink, 16);
    });
    frames.push({ art, heading: heading + "   ·   flow = " + total, note });
  };
  while (true) {
    for (let i = 0; i < 6; i++) level[i] = -1;
    level[0] = 0;
    const queue = [0];
    for (const u of queue)
      for (const e of adj[u])
        if (r[e] > 0 && level[to[e]] < 0) {
          level[to[e]] = level[u] + 1;
          queue.push(to[e]);
        }
    if (level[5] < 0) {
      const cut = edges.filter(
        ([u, v, c]) => c && level[u] >= 0 && level[v] < 0,
      );
      record(
        t("最大流 = 最小割", "Max flow = min cut"),
        t(
          "汇点不可达。红色节点为残量图中源点可达集，割边为 ",
          "Sink unreachable. Red nodes are reachable from S. Cut edges: ",
        ) + cut.map(([u, v]) => names[u] + "→" + names[v]).join(" · "),
        true,
      );
      break;
    }
    phase++;
    record(
      t("第 " + phase + " 轮分层", "Level graph " + phase),
      phase === 1
        ? t(
            "边上标注流量 / 容量，d 为本轮层号。沿层号递增的边寻找增广路。",
            "Edges show flow / capacity. Follow increasing levels d.",
          )
        : t(
            "原来的分层图已无路可走。新的增广路需要经过 C → A，撤回先前的分配。",
            "The previous level graph is blocked. Follow C → A to undo the earlier assignment.",
          ),
    );
    const cur = Array(6).fill(0);
    function dfs(u: number, f: number): number {
      if (u === 5) return f;
      for (; cur[u] < adj[u].length; cur[u]++) {
        const e = adj[u][cur[u]],
          v = to[e];
        if (!r[e] || level[v] !== level[u] + 1) continue;
        path.push(e);
        const sent = dfs(v, Math.min(f, r[e]));
        if (sent) {
          r[e] -= sent;
          r[e ^ 1] += sent;
          return sent;
        }
        path.pop();
      }
      return 0;
    }
    while (true) {
      path.length = 0;
      const f = dfs(0, Infinity);
      if (!f) break;
      total += f;
      record(
        ["S", ...path.map((e) => names[to[e]])].join(" → "),
        path.some((e) => e % 2)
          ? t(
              "红色虚线为反向边。A → C 的流量减一，A 改走 D，C 留给 B。",
              "The dashed red edge cancels A → C. A takes D and B takes C.",
            )
          : t(
              "沿红色路径推送 1 单位，正向残量减一，反向残量加一。",
              "Push one unit along the red path and update both residual capacities.",
            ),
      );
    }
  }
  return frames;
}

export function beats(t: Translate, x: number) {
  const a = [8, 3, 8, 2, 7, 4, 5, 1],
    frames: Frame[] = [];
  const sum = () => a.reduce((v, n) => v + n, 0);
  function graph(l: number, r: number) {
    return (
      a
        .map((v, i) => {
          const left = 28 + i * 69,
            h = v * 20,
            on = i >= l && i <= r;
          return (
            rect(left, 208 - h, 45, h, on ? (v > x ? red : ink) : "#c4cfca") +
            text(left + 22, 198 - h, String(v)) +
            text(left + 22, 238, "[" + i + "]", on ? ink : muted)
          );
        })
        .join("") + line(12, 208 - 20 * x, 575, 208 - 20 * x, red, 2, true)
    );
  }
  function visit(l: number, r: number) {
    const b = a.slice(l, r + 1),
      mx = Math.max(...b),
      second = Math.max(...b.filter((v) => v < mx)),
      cnt = b.filter((v) => v === mx).length;
    const skip = x >= mx,
      whole = x > second && !skip,
      old = sum();
    const art =
      graph(l, r) +
      text(
        296,
        275,
        "max₁ = " +
          mx +
          "     max₂ = " +
          (second === -Infinity ? "−∞" : second) +
          "     count = " +
          cnt,
      );
    let note = "";
    if (skip)
      note = t(
        "最大值不超过上限，跳过整个节点。",
        "Maximum already within the cap. Skip this node.",
      );
    else if (whole) {
      for (let i = l; i <= r; i++) a[i] = Math.min(x, a[i]);
      note =
        t("只有最大值会变。", "Only maxima change. ") +
        "Σ = " +
        old +
        " − (" +
        mx +
        " − " +
        x +
        ") × " +
        cnt +
        " = " +
        sum();
    } else
      note =
        second === x
          ? t(
              "上限恰好等于严格次大值。两组值会合并，必须下探才能维护新的次大值和计数。",
              "The cap equals the second maximum. Descend to handle merged counts and the new second maximum.",
            )
          : t(
              "上限低于次大值，多组数会变。递归访问左右子树。",
              "Multiple distinct values change. Descend into both children.",
            );
    frames.push({
      art,
      heading:
        "[" +
        l +
        ", " +
        r +
        "]   ·   " +
        (skip
          ? t("跳过", "Skip")
          : whole
            ? t("整段更新", "Apply cap")
            : t("下探", "Split")),
      note,
    });
    if (!skip && !whole) {
      const mid = (l + r) >> 1;
      visit(l, mid);
      visit(mid + 1, r);
    }
  }
  visit(0, 7);
  frames.push({
    art: graph(0, 7),
    heading: "Σ = " + sum(),
    note:
      t("回溯合并完成，访问节点数 ", "Updated. Nodes visited: ") +
      frames.length +
      " / 15",
  });
  return frames;
}

export function sam(t: Translate, str: string) {
  const frames: Frame[] = [],
    next: Record<string, number>[] = [{}, {}],
    len = [0, 0],
    link = [0, 0];
  let last = 1;
  for (let i = 0; i < str.length; i++) {
    const ch = str[i],
      cur = next.length;
    next.push({});
    len[cur] = len[last] + 1;
    let p = last,
      clone = 0,
      q = 0;
    while (p && !next[p][ch]) {
      next[p][ch] = cur;
      p = link[p];
    }
    if (!p) link[cur] = 1;
    else {
      q = next[p][ch];
      if (len[p] + 1 === len[q]) link[cur] = q;
      else {
        clone = next.length;
        next.push({ ...next[q] });
        len[clone] = len[p] + 1;
        link[clone] = link[q];
        while (p && next[p][ch] === q) {
          next[p][ch] = clone;
          p = link[p];
        }
        link[q] = link[cur] = clone;
      }
    }
    last = cur;
    let art = "",
      count = 0;
    const w = 540 / Math.max(6, next.length - 1);
    for (let j = 1; j < next.length; j++) {
      const x = 38 + (j - 0.5) * w;
      const color = j === clone ? red : j === cur ? ink : "#92a8a2";
      const height = 20 * (len[j] - len[link[j]]);
      count += height / 20;
      art += rect(
        x - w * 0.32,
        198 - 20 * len[j],
        w * 0.64,
        Math.max(2, height),
        color,
      );
      art +=
        text(x, 186 - 20 * len[j], String(len[j]), ink, 16) +
        text(x, 226, String(j)) +
        text(x, 266, j === 1 ? "–" : String(link[j]), ink, 16);
    }
    art += text(23, 226, "id", ink, 14) + text(24, 266, "link", ink, 14);
    frames.push({
      art,
      heading:
        str.slice(0, i + 1) +
        "   ·   " +
        t("不同子串 ", "Distinct substrings ") +
        count,
      note:
        (clone
          ? t("克隆状态 ", "Clone ") +
            q +
            " → " +
            clone +
            t("，重定向后缀链接。", " and redirect suffix links. ")
          : t("新增状态 ", "New state ") + cur + t("。", ". ")) +
        t(
          "柱高为 len[v] − len[link[v]]，相加就是不同子串数。",
          "Bar heights are len[v] − len[link[v]]. Their sum counts distinct substrings.",
        ),
    });
  }
  return frames;
}
