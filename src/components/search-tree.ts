type Branch = [number, number, number][];
type Log = [number, number, Branch[]];
export function tree(
  root: HTMLElement,
  t: (z: string, e: string) => string,
  coord: (p: number) => string,
  preview: (moves:number[]) => void,
) {
  const details = document.createElement("section");
  details.className = "search-log";
  root.append(details);
  details.innerHTML =
    "<h2>" +
    t("MCTS 搜索树", "MCTS search tree") +
    '</h2><p></p><input type="range" min="1" aria-label="MCTS"><div></div><details><summary>' + t("根节点统计", "Root statistics") + '</summary><section></section><small></small></details>';
  const slider = details.querySelector("input")!,
    panel = details.querySelector("div")!;
  const stats = details.querySelector("details")!;

  let data: Log[][] | undefined,
    game = -1,
    index = -1,
    selected = -1;
  const render = () => {
    const log = data?.[game]?.[index];
    preview([]);
    panel.replaceChildren();
    stats.hidden = !log?.[2].length;
    slider.hidden = !log?.[2].length;
    const msg = details.querySelector("p")!,
      info = details.querySelector("small")!;
    info.textContent = "";
    if (!log) {
      msg.textContent = t("暂无搜索记录", "No search record");
      return;
    }
    const [cp, rule, paths] = log;
    if (!paths.length) {
      msg.textContent = t(
        "规则发现直接取胜的落点，跳过搜索。",
        "An immediate win bypassed search.",
      );
      return;
    }
    slider.max = String(paths.length);
    const k = Math.min(+slider.value, paths.length);
    msg.textContent =
      (rule === 1 ? t("只搜索防守点 · ", "Defense only · ") : "") +
      t("模拟 ", "Simulation ") +
      k +
      " / " +
      paths.length;
    const rows = new Map<number, { n: number; w: number; p: number }>();
    for (const [[move, p, w]] of paths.slice(0, k)) {
      const v = rows.get(move) ?? { n: 0, w: 0, p };
      v.n++;
      v.w += w;
      rows.set(move, v);
    }
    const path = paths[k - 1];
    type Node = { move:number; count:number; children:Map<number,Node>; active:boolean }
    const make = (move:number):Node => ({move,count:0,children:new Map(),active:false})
    const rootNode = make(-1)
    paths.slice(0,k).forEach((branch,i)=>{
      let node=rootNode
      node.count++
      for(const [move] of branch){
        if(!node.children.has(move)) node.children.set(move,make(move))
        node=node.children.get(move)!
        node.count++
        if(i===k-1) node.active=true
      }
    })
    let leaves=0, depth=0, edges="", labels=""
    function place(node:Node,level:number,moves:number[]=[]):number {
      depth=Math.max(depth,level)
      const x=26+level*62
      const children=[...node.children.values()].map(child=>({child,y:place(child,level+1,[...moves,child.move])}))
      const y=children.length ? (children[0].y+children[children.length-1].y)/2 : 19+leaves++*38
      for(const {child,y:cy} of children){
        edges+=`<path d="M${x+19} ${y} C${x+32} ${y} ${x+30} ${cy} ${x+43} ${cy}" stroke="${child.active?'var(--home-seal)':'currentColor'}" opacity="${child.active?1:.35}" stroke-width="${child.active?2:1.2}"/>`
      }
      const chosen=level===1 && node.move===selected
      const name=level?coord(node.move):t("根","Root")
      labels+=`<g data-line="${moves.join(",")}" tabindex="0" aria-label="${name}, N ${node.count}" transform="translate(${x} ${y})"><title>${name} · N = ${node.count}</title>
        <rect x="-20" y="-14" width="40" height="28" rx="6" fill="${node.active?'var(--home-seal)':level?'var(--home-paper)':'var(--home-ink)'}" stroke="${chosen?'var(--home-gold)':'var(--home-rule)'}" stroke-width="${chosen?3:1}"/>
        <text y="-1" fill="${node.active||!level?'var(--home-paper)':'currentColor'}">${name}<tspan x="0" dy="11" font-size="10">N ${node.count}</tspan></text></g>`
      return y
    }
    place(rootNode,0)
    const width=52+depth*62
    panel.className="six-tree"
    panel.innerHTML=`<svg viewBox="0 0 ${width} ${leaves*38}" style="width:100%;max-width:${width}px;max-height:320px" text-anchor="middle" fill="none">${edges}${labels}</svg>`
    const key = document.createElement("p")
    key.textContent = t("红色为本次路径，金框为实战落点，N 为访问次数。","Red = current path · gold = played move · N = visits")
    const hint = t("悬停节点，在棋盘上按编号看推演顺序。","Hover a node to preview the numbered continuation.")
    const line = document.createElement("p")
    line.textContent = hint
    panel.append(key,line)
    for(const group of panel.querySelectorAll<SVGGElement>("g[data-line]")){
      const moves = group.dataset.line?.split(",").filter(Boolean).map(Number) ?? []
      const show = () => {
        preview(moves)
        line.textContent = moves.length ? moves.map(coord).join(" → ") : hint
      }
      const clear = () => { preview([]); line.textContent = hint }
      group.onpointerenter = group.onfocus = show
      group.onpointerleave = group.onblur = clear
    }
    const trace = document.createElement("p")
    trace.className="six-backup"
    trace.textContent = t("本次回传　","Backup · ") + [...path].reverse().map(([p,,w])=>coord(p)+" "+(w>0?"+":"")+w.toFixed(2)).join(" → ")
    panel.append(trace)
    const grid = document.createElement("table");
    grid.innerHTML =
      "<thead><tr><th>" +
      t("落点", "Move") +
      "</th><th>N</th><th>P</th><th>W</th><th>Q</th><th>U</th></tr></thead>";
    const body = grid.createTBody();
    for (const [move, { n, w, p }] of [...rows].sort(
      ([a, x], [b, y]) => y.n - x.n || a - b,
    )) {
      const row = body.insertRow();
      if (move === path[0][0]) row.className = "visited";
      for (const s of [
        coord(move) + (move === selected ? " *" : ""),
        String(n),
        p.toFixed(3),
        w.toFixed(2),
        (w / n).toFixed(2),
        ((cp * p * Math.sqrt(k)) / (1 + n)).toFixed(2),
      ])
        row.insertCell().textContent = s;
    }
    stats.querySelector("section")!.replaceChildren(grid);
    info.textContent = t(
      "仅列已访问的根分支。高亮为本次模拟，* 为实战落点。N 访问数，P 搜索先验，W 子节点累计值，Q = W/N，U 为本次回传后的探索项。",
      "Visited root branches only. Highlight = current path, * = move played. N visits, P search prior, W child value sum, Q = W/N, U exploration bonus after backup.",
    );
  };
  let started = false;
  const load = () => {
    if (!started) {
      started = true;
      fetch("/assets/projects/six-search.json")
        .then((r) => r.json())
        .then((d) => {
          data = d;
          render();
        })
        .catch(() => {
          started = false;
          render();
        });
    }
    render();
  };
  slider.oninput = render;
  return (g: number, i: number, p?: number) => {
    details.hidden = p === undefined;
    if (game === g && index === i) return;
    game = g;
    index = i;
    selected = p ?? -1;
    slider.max = "16";
    slider.value = "16";
    if (!details.hidden) load();
  };
}
