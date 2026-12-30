import { buildSam, code, inspectState, type Step } from "./sam-model";
type T = (zh: string, en: string) => string;
function diagram(
  f: Step,
  selected: number,
  tree: boolean,
  trail: Set<string>,
  t: T,
) {
  const nodes = f.states,
    pts: number[][] = [[]],
    layers: number[][] = [];
  let depth = 0;
  nodes.forEach((v, id) => {
    if (!id) return;
    let k = v.len;
    if (tree) {
      k = 0;
      for (let p = v.link; p; p = nodes[p].link) k++;
    }
    (layers[k] ??= []).push(id);
    depth = Math.max(k, depth);
  });
  const width = Math.max(670, depth * 99 + 100);
  const height = Math.max(
    335,
    Math.max(...layers.map((l) => l.length)) * 73 + 110,
  );
  layers.forEach((ids, k) =>
    ids.forEach((id, j) => {
      pts[id] = [
        55 + ((width - 110) * k) / Math.max(depth, 1),
        height / 2 + (j - (ids.length - 1) / 2) * (ids.length === 2 ? 124 : 76),
      ];
    }),
  );
  const edges: string[] = [],
    labels: string[] = [],
    states: string[] = [];
  const defs = ["#7893bb", "#3159d5", "#d65029"]
    .map(
      (c, i) =>
        '<marker id="arr' +
        i +
        '" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10Z" fill="' +
        c +
        '"/></marker>',
    )
    .join("");
  function edge(a: number, b: number, ch: string, link = false) {
    const [x, y] = pts[a],
      [u, v] = pts[b];
    const jump = Math.abs(nodes[b].len - nodes[a].len);
    const bend = tree
      ? 0
      : link
        ? Math.min(112, 50 + jump * 11)
        : jump > 1
          ? (nodes[a].copy || nodes[b].copy ? 1 : -1) *
            Math.min(97, 38 + jump * 10)
          : 0;
    const cx = (x + u) / 2,
      cy = (y + v) / 2 + bend * 2;
    const angle1 = Math.atan2(cy - y, cx - x),
      angle2 = Math.atan2(cy - v, cx - u);
    const x0 = x + 21 * Math.cos(angle1),
      y0 = y + 21 * Math.sin(angle1),
      x1 = u + 23 * Math.cos(angle2),
      y1 = v + 23 * Math.sin(angle2);
    const active = (f.edge?.[0] === a && f.edge[1] === ch) || trail.has(a + ch);
    const mode = link || active ? 2 : a === selected || b === selected ? 1 : 0;
    const color = ["#7893bb", "#3159d5", "#d65029"][mode];
    edges.push(
      `<path d="M${x0} ${y0} Q${cx} ${cy} ${x1} ${y1}" fill="none" stroke="${color}" stroke-width="${mode ? 2.5 : 1.6}" ${link ? 'stroke-dasharray="5 4"' : ""} marker-end="url(#arr${mode})"/>`,
    );
    if (ch) {
      const m = (x0 + x1 + 2 * cx) / 4,
        n = (y0 + y1 + 2 * cy) / 4;
      labels.push(
        `<text x="${m}" y="${n + 5}" stroke="#f4f8ff" stroke-width="8" paint-order="stroke" fill="${mode ? color : "#344d72"}">${ch}</text>`,
      );
    }
  }
  nodes.forEach((v, id) => {
    if (!id) return;
    const [x, y] = pts[id];
    if (tree) {
      if (v.link) edge(id, v.link, "", true);
    } else {
      for (const [ch, dst] of Object.entries(v.next)) edge(id, dst, ch);
      if (id === selected && v.link) edge(id, v.link, "", true);
    }
    const color = v.copy ? "#b74122" : "#2d54c5";
    const on = selected === id;
    states.push(`<g tabindex="0" role="button" aria-label="${t("状态", "State")} ${id}" aria-pressed="${on}" data-node="${id}" transform="translate(${x} ${y})">
 ${on ? '<circle r="27" fill="' + color + '" opacity=".12"/>' : ""}
 <circle r="20" fill="${on ? color : "#fff"}" stroke="${color}" stroke-width="2"/>
 <text y="5" fill="${on ? "white" : color}">${id}</text>
 <text y="40" font-size="13" fill="${color}" stroke="#f4f8ff" stroke-width="5" paint-order="stroke">${v.copy ? "clone · " : ""}l=${v.len}</text></g>`);
  });
  return (
    '<svg viewBox="0 0 ' +
    width +
    " " +
    height +
    '" style="min-width:' +
    Math.round(width * 0.79) +
    'px" text-anchor="middle"><defs>' +
    defs +
    "</defs>" +
    [...edges, ...labels, ...states].join("") +
    "</svg>"
  );
}
export function samStudio(root: HTMLElement, t: T) {
  root.className = "sam";
  root.innerHTML = `<div class="sam-input">
 <form><label>${t("输入串", "String")} <input name="word" maxlength="18" pattern="[a-z]{1,18}" required value="abb" title="a–z · 1–18"></label>
 <button class="primary">${t("构建", "Build")}</button></form>
 <div class="samples">${["abb", "banana", "abcbc", "ababab"].map((s) => "<button>" + s + "</button>").join("")}</div>
 <label>${t("查找子串", "Find substring")} <input class="find" maxlength="18" placeholder="aba"></label>
 </div>
 <div class="sam-strip"></div>
 <section class="sam-view"><div class="sam-main">
 <div class="sam-tabs"><button>${t("转移图", "Transitions")}</button><button>${t("后缀链接树", "Suffix links")}</button><button>${t("状态表", "States")}</button></div>
 <div class="graph"></div>
 <div class="sam-result"></div>
 <div class="sam-transport"><button class="back" aria-label="${t("上一步", "Back")}">←</button><button class="play"></button><input class="scrub" type="range" min="0" aria-label="${t("执行步骤", "Step")}"><small></small><button class="next" aria-label="${t("下一步", "Next")}">→</button></div>
 </div>
 <aside><div class="sam-note" aria-live="polite"></div><div class="sam-code"></div>
 <div class="code-links"><a href="https://github.com/Wch727/icpc-algorithm-template/blob/main/03-字符串/后缀自动机SAM.cpp" target="_blank" rel="noopener">C++ ↗</a>
 <button class="jump">${t("跳到克隆", "Find clone")}</button></div></aside></section>
 <section class="sam-state"></section>`;
  const el = <T extends HTMLElement = HTMLElement>(selector: string) =>
    root.querySelector<T>(selector)!;
  const word = el<HTMLInputElement>("input[name=word]"),
    find = el<HTMLInputElement>(".find"),
    range = el<HTMLInputElement>(".scrub");
  const tabs = [
    ...root.querySelectorAll<HTMLButtonElement>(".sam-tabs button"),
  ];
  const play = el("button.play"),
    jump = el<HTMLButtonElement>(".jump"),
    graph = el(".graph");
  let str = word.value,
    frames = buildSam(str, t),
    cursor = 0,
    view = 0,
    selected = 0,
    timer = 0;
  const stop = () => {
    clearInterval(timer);
    timer = 0;
    play.textContent = t("播放", "Play");
  };
  const source = el(".sam-code");
  source.innerHTML = code
    .map(
      (line, i) =>
        "<div><i>" + String(i + 1).padStart(2, "0") + "</i>" + line + "</div>",
    )
    .join("");
  function draw() {
    const f = frames[cursor],
      v = f.states,
      query = find.value;
    let id = selected || f.focus;
    const trail = new Set<string>();
    const complete = f.done
      ? f
      : frames
          .slice(0, cursor)
          .reverse()
          .find((g) => g.done)!;
    let status = "";
    if (query && f.done) {
      id = 1;
      for (const c of query) {
        if (!v[id].next[c]) {
          status = t("没有匹配的子串", "No match");
          break;
        }
        trail.add(id + c);
        id = v[id].next[c];
      }
      if (!status)
        status =
          t("匹配成功 · 出现 ", "Found · occurrences ") +
          inspectState(f, id, str).ends.length;
    } else if (query)
      status = t("完成当前字符后再匹配", "Finish this character to match");
    const info = inspectState(f, id, str),
      node = v[id];
    const count = complete.states
      .slice(2)
      .reduce((n, k) => n + k.len - complete.states[k.link].len, 0);
    el(".sam-strip").innerHTML =
      '<button data-prefix="0">ε</button>' +
      [...str]
        .map(
          (c, i) =>
            '<button data-prefix="' +
            (i + 1) +
            '" aria-pressed="' +
            (i + 1 === f.index) +
            '" class="' +
            (i < complete.index ? "past" : "") +
            '">' +
            c +
            "</button>",
        )
        .join("") +
      "<span>" +
      t("已完成前缀 · 不同子串 ", "Distinct in completed prefix ") +
      count +
      "</span>";
    tabs.forEach((b, i) => b.setAttribute("aria-pressed", String(view === i)));
    if (view === 2) {
      graph.innerHTML =
        "<table><thead><tr><th>ID</th><th>len</th><th>link</th><th>clone ←</th><th>next</th></tr></thead><tbody>" +
        v
          .slice(1)
          .map(
            (u, j) =>
              '<tr><td><button data-node="' +
              (j + 1) +
              '" aria-pressed="' +
              (id === j + 1) +
              '">' +
              (j + 1) +
              "</button></td><td>" +
              u.len +
              "</td><td>" +
              (u.link || "–") +
              "</td><td>" +
              (u.copy || "–") +
              "</td><td>" +
              Object.entries(u.next)
                .map(([c, d]) => c + " → " + d)
                .join("　") +
              "</td></tr>",
          )
          .join("") +
        "</tbody></table>";
    } else {
      const scroll=graph.scrollLeft
      graph.innerHTML = diagram(f, id, view === 1, trail, t);
      graph.scrollLeft=scroll
      const focus = graph.querySelector<SVGGElement>("[aria-pressed=true]")!;
      const left =
        focus.getBoundingClientRect().left - graph.getBoundingClientRect().left;
      if (left < 18 || left > graph.clientWidth - 66)
        graph.scrollLeft += left - graph.clientWidth / 2;
    }
    el(".sam-result").textContent =
      status ||
      (view === 2
        ? t("点击编号查看状态。", "Select an ID to inspect it.")
        : view === 1
          ? t(
              "虚线从状态指向它的后缀链接。尚未连好的状态会暂时独立。",
              "Dashed arrows point to suffix links. Unlinked states are temporarily isolated.",
            )
          : t(
              "实线为字符转移，虚线为选中状态的后缀链接。点击节点查看子串。",
              "Solid arrows are transitions. Dashes show the selected suffix link. Select a state to inspect.",
            ));
    el(".sam-note").innerHTML =
      "<strong>" +
      f.title +
      "</strong><p>" +
      f.note +
      "</p><small>cur " +
      f.cur +
      "　p " +
      f.p +
      "　q " +
      (f.q || "–") +
      "　clone " +
      (f.clone || "–") +
      "</small>";
    const line = source.children[f.line] as HTMLElement;
    source.querySelector(".active")?.classList.remove("active");
    line.classList.add("active");
    source.scrollTop = line.offsetTop - source.clientHeight / 2 + 12;
    el(".sam-state").innerHTML =
      "<div><b>" +
      t("状态 ", "State ") +
      id +
      "</b>　len = " +
      node.len +
      "　link = " +
      (node.link || "–") +
      (node.copy ? "　clone ← " + node.copy : "") +
      "</div><div>" +
      (id === 1
        ? t("根节点 · 空串", "Root · empty string")
        : !f.done
          ? t(
              "构建中，完成这个字符后可查看等价类与结束位置。",
              "Finish this extension to inspect the equivalence class and end positions.",
            )
          : "<b>endpos = { " +
            info.ends.join(", ") +
            " }</b>　" +
            t("长度范围 ", "Lengths ") +
            info.low +
            " … " +
            node.len +
            "<p>" +
            info.strings.join("　") +
            "</p>") +
      "</div>";
    range.max = String(frames.length - 1);
    range.value = String(cursor);
    el(".sam-transport small").textContent = cursor + " / " + range.max;
    el<HTMLButtonElement>(".back").disabled = !cursor;
    el<HTMLButtonElement>(".next").disabled = cursor === frames.length - 1;
    jump.disabled = !frames.some((g) => g.line === 14);
  }
  function seek(i: number) {
    stop();
    selected = 0;
    cursor = i;
    draw();
  }
  function build(s: string) {
    word.value = str = s;
    frames = buildSam(str, t);
    find.value = "";
    view = 0;
    seek(frames.length - 1);
  }
  el("form").onsubmit = (e) => {
    e.preventDefault();
    build(word.value);
  };
  root
    .querySelectorAll<HTMLButtonElement>(".samples button")
    .forEach((b) => (b.onclick = () => build(b.textContent!)));
  tabs.forEach(
    (b, i) =>
      (b.onclick = () => {
        view = i;
        draw();
      }),
  );
  range.oninput = () => seek(+range.value);
  el(".back").onclick = () => seek(Math.max(0, cursor - 1));
  el(".next").onclick = () => seek(Math.min(frames.length - 1, cursor + 1));
  jump.onclick = () => {
    const k = frames.findIndex((f, j) => f.line === 14 && j > cursor);
    seek(k < 0 ? frames.findIndex((f) => f.line === 14) : k);
  };
  el(".sam-strip").onclick = (e) => {
    const prefix = (e.target as HTMLElement).dataset.prefix;
    if (prefix) seek(frames.findIndex((f) => f.done && f.index === +prefix));
  };
  graph.onclick = (e) => {
    const n = (e.target as Element).closest<HTMLElement>("[data-node]");
    if (n) {
      stop();
      selected = Number(n.dataset.node);
      find.value = "";
      draw();
    }
  };
  graph.onkeydown = (e) => {
    if (
      (e.key === "Enter" || e.key === " ") &&
      e.target instanceof SVGGElement
    ) {
      e.preventDefault();
      selected = Number(e.target.dataset.node);
      stop();
      find.value = "";
      draw();
      graph.querySelector<SVGGElement>("[aria-pressed=true]")?.focus();
    }
  };
  find.oninput = () => {
    stop();
    selected = 0;
    if (find.value) {
      view = 0;
      cursor = frames.length - 1;
    }
    draw();
  };
  play.onclick = () => {
    if (timer) {
      stop();
      return;
    }
    if (cursor === frames.length - 1) seek(0);
    selected = 0;
    find.value = "";
    play.textContent = t("暂停", "Pause");
    timer = window.setInterval(() => {
      cursor++;
      draw();
      if (cursor === frames.length - 1) stop();
    }, 1000);
  };
  seek(frames.findIndex((f) => f.index === 3 && f.done));
  return stop;
}
