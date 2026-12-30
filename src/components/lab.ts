import {samStudio} from "./sam-studio";
import {tree} from "./search-tree";
import { contest } from "./contest";
import { mountExperiment } from "./experiments";
class ProjectLab extends HTMLElement {
  dispose?: () => void;
  timer = 0;
  disconnectedCallback() {
    this.dispose?.();
    clearInterval(this.timer);
  }
  connectedCallback() {
    const t = (zh: string, en: string) => (this.lang === "en" ? en : zh);
    const box = this.querySelector<HTMLElement>(".lab-tools")!;
    const previous = box.querySelector("output");
    if (previous) this.append(previous);
    box.replaceChildren();
    const out = this.querySelector("output")!;
    const el = <T extends keyof HTMLElementTagNameMap>(tag: T) =>
      box.appendChild(document.createElement(tag));
    const button = (name: string, f: () => void) => {
      const b = el("button");
      b.textContent = name;
      b.onclick = f;
      return b;
    };
    const slider = (label: string, max: number, v: number) => {
      const s = el("input");
      s.type = "range";
      s.max = String(max);
      s.value = String(v);
      s.setAttribute("aria-label", label);
      return s;
    };
    const k = this.dataset.kind;
    if (k === "heart-harbor") {
      const options = [
        ["开心", "Happy", "记下一件让你笑出声的事吧。", "What made you smile?"],
        [
          "平静",
          "Calm",
          "今天最安静的几分钟，你在哪儿？",
          "Where did you find a quiet moment today?",
        ],
        [
          "疲惫",
          "Tired",
          "先歇一会儿。今天有什么事可以留到明天？",
          "Take a break. What could wait until tomorrow?",
        ],
      ];
      out.value = t(
        "选一个此刻的心情。这里只做演示，不记录选择。",
        "How are you feeling? This demo saves nothing.",
      );
      options.forEach(([zh, en, cn, eng]) => {
        const b = button(t(zh, en), () => {
          box
            .querySelectorAll("button")
            .forEach((item) =>
              item.setAttribute("aria-pressed", String(item === b)),
            );
          out.value = t(cn, eng);
        });
        b.setAttribute("aria-pressed", "false");
      });
      return;
    }
    if (k === "algorithm-notebook") {
      if(this.dataset.demo==="2"){ this.dispose=samStudio(box,t);return }
      return contest(box,out,t)
    }
    if (k && k !== "connect6") {
      this.dispose = mountExperiment(k, box, out, t);
      return;
    }
    const canvas = el("canvas"),
      board = k === "connect6";
    canvas.width = 1000;
    canvas.height = board ? 1000 : 400;
    const c = canvas.getContext("2d")!;
    const clear = () => {
      c.clearRect(0, 0, 1000, 1000);
      c.fillStyle = "#21494a";
      c.lineWidth = 4;
      c.strokeStyle = "#315f63";
    };
    const dot = (x: number, y: number, r: number, color: string) => {
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.fillStyle = color;
      c.fill();
    };
    if (board) {
      canvas.className = "board";
      canvas.tabIndex = 0;
      canvas.setAttribute(
        "aria-label",
        t("方向键移动，回车落子", "Arrow keys to move, Enter to play"),
      );
      const lines: number[][] = [];
      for (let i = 0; i < 361; i++)
        for (const [dx, dy] of [
          [1, 0],
          [0, 1],
          [1, 1],
          [-1, 1],
        ]) {
          const x = (i % 19) + 5 * dx,
            y = Math.floor(i / 19) + 5 * dy;
          if (x >= 0 && x < 19 && y < 19)
            lines.push(
              Array.from({ length: 6 }, (_, j) => i + j * (19 * dy + dx)),
            );
        }
      let moves: number[] = [],
        cursor = 180;
      const side = (i: number) => (Math.floor((i + 1) / 2) % 2) + 1;
      const cells = (n: number) => {
        const a = Array(361).fill(0);
        moves.slice(0, n).forEach((p, i) => (a[p] = side(i)));
        return a;
      };
      const end = (a: number[]) =>
        lines.find((l) => a[l[0]] && l.every((p) => a[p] === a[l[0]]));
      const choose = (a: number[]) => {
        const score = a.map((v, i) =>
          v ? -Infinity : 20 - Math.hypot((i % 19) - 9, Math.floor(i / 19) - 9),
        );
        for (const l of lines) {
          const b = l.filter((p) => a[p] === 1).length,
            w = l.filter((p) => a[p] === 2).length;
          if (b && w) continue;
          for (const p of l)
            if (!a[p])
              score[p] += w
                ? [0, 3, 18, 120, 9000, 1e8][w]
                : [1, 2, 16, 100, 4500, 1e6][b];
        }
        return score.indexOf(Math.max(...score));
      };
      const range = slider(t("复盘", "Replay"), 0, 0);
      type Frame = [number, number, [number, number][]];
      let games: { frames: Frame[] }[] = [],
        game = -1,
        heat = true,
        threats = true,
        floor=0, saved: number[] = [];
      const menu = el("select");
      menu.setAttribute("aria-label", t("选择棋局", "Select game"));
      menu.add(new Option(t("人机 · 执黑对规则程序", "Play Black vs rules")));
      box.prepend(menu);
      const legend = el("div");
      legend.style.cssText = "white-space:pre-line;font-variant-numeric:tabular-nums";
      const coord = (p: number) =>
        String.fromCharCode(65 + (p % 19)) + (1 + Math.floor(p / 19));
      const params=new URLSearchParams(location.search)
      const speed=el('select')
      speed.setAttribute('aria-label',t('回放速度','Speed'))
      for (const n of [.5,1,2,4])speed.add(new Option(n+'×',String(n)))
      speed.value="1"
      const chart=el('canvas')
      chart.width=1000;chart.height=170
      chart.style.cssText='height:auto;cursor:crosshair;order:4'
      chart.setAttribute('aria-label',t('黑方视角估值，点选局面','Black evaluation, click to seek'))
      const caption=el('small')
      caption.style.cssText="order:3;width:100%"
      const keys=el('select')
      keys.setAttribute("aria-label",t("关键局面","Key positions"))
      let previewBase: ImageData | undefined
      const inspect=tree(box,t,coord,continuation=>{
        if(previewBase) c.putImageData(previewBase,0,0)
        previewBase=undefined
        if(!continuation.length) return
        previewBase=c.getImageData(0,0,1000,1000)
        c.save()
        c.textAlign="center"
        c.textBaseline="middle"
        c.font="bold 26px system-ui"
        continuation.forEach((p,i)=>{
          const x=50*(1+p%19), y=50*(1+Math.floor(p/19))
          const black=side(+range.value+i)===1
          dot(x,y,24,"#ba482c")
          dot(x,y,20,black?"#172e31":"#fffdf3")
          c.fillStyle=black?"white":"#172e31"
          c.fillText(String(i+1),x,y)
        })
        c.restore()
      })
      const hover=el("small");hover.style.width="100%"
      const branch=button(t('从这里试下','Explore from here'),()=>{
        const n=+range.value
        // Black moves next in a playable branch.
        if(game<0||side(n)!==1||end(cells(n)))return
        floor=n; saved=moves.slice(0,n)
        menu.selectedIndex=0;menu.dispatchEvent(new Event("change"))
      })
      const share=button(t("复制局面链接","Copy position"),async()=>{
        const url=new URL(location.href)
        url.search="?game="+game+"&ply="+range.value;url.hash="lab"
        try{await navigator.clipboard.writeText(url.href);hover.textContent=t("链接已复制","Link copied")}catch{hover.textContent=url.href}
      })
      const seek=(n:number)=>{stop();range.value=String(Math.max(0,Math.min(n,moves.length)));draw()}
      keys.onchange=()=>{if(keys.value!=='')seek(+keys.value)}
      chart.onclick=e=>seek(Math.round((e.offsetX/chart.clientWidth*1000-40)/930*moves.length))
      canvas.onpointermove=e=>{
        const x=Math.round(e.offsetX*20/canvas.clientWidth)-1,y=Math.round(e.offsetY*20/canvas.clientHeight)-1
        if(x<0||x>=19||y<0||y>=19)return
        const p=y*19+x,w=games[game]?.frames[+range.value]?.[2].find(([q])=>q===p)?.[1]
        hover.textContent=coord(p)+(w==null?'':' · π '+(w*100).toFixed(2)+'%')
      }
      canvas.onpointerleave=()=>hover.textContent=''
      const draw = () => {
        previewBase=undefined
        const n = +range.value,
          a = cells(n),
          win = end(a);
        clear();
        c.fillStyle = "#e6c997";
        c.fillRect(0, 0, 1000, 1000);
        c.strokeStyle = "#835e39";
        c.lineWidth = 2;
        for (let i = 50; i <= 950; i += 50) {
          c.beginPath();
          c.moveTo(i, 50);
          c.lineTo(i, 950);
          c.moveTo(50, i);
          c.lineTo(950, i);
          c.stroke();
        }
        for (const x of [200, 500, 800])
          for (const y of [200, 500, 800]) dot(x, y, 6, "#75542f");
        const frame = games[game]?.frames[n];
        c.font="24px Georgia";c.textAlign="center";c.fillStyle="#603f22"
        for(let i=0;i<19;i++){
          c.fillText(String.fromCharCode(65+i),50*(i+1),29)
          c.fillText(String(i+1),20,58+i*50)
        }
        reading.hidden=chart.hidden=caption.hidden=keys.hidden=branch.hidden=share.hidden=game<0
        branch.disabled=side(n)!==1||!!win||n===361
        branch.title=t("轮到黑方时可接管，白方按规则应对","Take Black on its turn against the rules engine")
        inspect(game,n,frame?.[0])
        if(game>=0){
          keys.value=frame&&frame[2][0][0]!==frame[0]?String(n):""
          caption.textContent=t("横轴是已落子数，绿线是落子前的模型估值。中线为 0，上方偏向黑方，下方偏向白方。红线标出当前进度，点击曲线可跳转。","Stones played → Green shows the model evaluation before each move. Above zero favors Black, below favors White. Red marks your position. Click to jump.")
          const ctx=chart.getContext("2d")!
          ctx.fillStyle="#f4f3ed";ctx.fillRect(0,0,1000,170)
          ctx.font="20px Georgia";ctx.fillStyle="#315c5d";ctx.fillText("+1",4,25);ctx.fillText("−1",4,160)
          ctx.fillRect(40,85,930,1)
          ctx.beginPath();ctx.strokeStyle="#27746e";ctx.lineWidth=4
          games[game].frames.forEach(([,v],i)=>ctx.lineTo(40+i*930/moves.length,85-67*v*(side(i)===1?1:-1)))
          ctx.stroke();ctx.fillStyle="#a84b31";ctx.fillRect(40+n*930/moves.length,6,3,158)
        }
        if (frame && heat)
          for (const [p, w] of frame[2])
            dot(
              50 * (1 + (p % 19)),
              50 * (1 + Math.floor(p / 19)),
              6 + 18 * Math.sqrt(w),
              "#007e84bd",
            );
        if (threats && !win)
          for (const l of lines)
            for (const color of [1, 2]) {
              if (
                l.filter((p) => a[p] === color).length < 4 ||
                l.some((p) => a[p] && a[p] !== color)
              )
                continue;
              c.beginPath();
              c.strokeStyle = color === 1 ? "#b44722aa" : "#2266adaa";
              c.lineWidth = 12;
              for (const p of l)
                c.lineTo(50 * (1 + (p % 19)), 50 * (1 + Math.floor(p / 19)));
              c.stroke();
            }
        legend.textContent = frame
          ? t("当前方估值 ", "Side to move · V ") +
            frame[1].toFixed(3) +
            t("　实际落点 ", "　Played ") +
            coord(frame[0]) +
            "\nπ " +
            frame[2]
              .slice(0, 3)
              .map(([p, w]) => coord(p) + " " + (100 * w).toFixed(1) + "%")
              .join(" / ")
          : "";
        a.forEach((v, p) => {
          const x = 50 * ((p % 19) + 1),
            y = 50 * (Math.floor(p / 19) + 1);
          if (v) {
            dot(x, y, 23, v === 1 ? "#192a31" : "#fffdf3");
            if (p === moves[n - 1] || win?.includes(p)) dot(x, y, 7, "#d45430");
          }
          if (p === cursor && canvas.matches(":focus-visible"))
            c.strokeRect(x - 24, y - 24, 48, 48);
        });
        out.value =
          game >= 0
            ? n +
              " / " +
              moves.length +
              " · " +
              (win
                ? a[win[0]] === 1
                  ? t("黑胜", "Black wins")
                  : t("白胜", "White wins")
                : n === 361
                  ? t("和棋", "Draw")
                  : side(n) === 1
                    ? t("黑方落子", "Black to move")
                    : t("白方落子", "White to move"))
            : t(
                "你执黑，先下一子，之后每次两子。白方为规则程序。",
                "You are Black. Play one stone, then two per turn. White uses rules.",
              ) +
              "\n" +
              n +
              " / " +
              moves.length +
              " · " +
              (win
                ? a[win[0]] === 1
                  ? t("黑胜", "Black wins")
                  : t("白胜", "White wins")
                : n === 361
                  ? t("和棋", "Draw")
                  : n < moves.length
                    ? t(
                        "复盘中，拖至末尾继续",
                        "Replay · slide to end to resume",
                      )
                    : t("还需落子 ", "Stones left ") + (n && n % 2 ? 2 : 1));
      };
      const stop = () => {
        clearInterval(this.timer);
        this.timer = 0;
      };
      const sync = () => {
        hover.textContent=""
        stop();
        range.max = String(moves.length);
        range.value = range.max;
        draw();
      };
      const play = (p: number) => {
        if (game >= 0) return;
        const a = cells(moves.length);
        if (
          +range.value !== moves.length ||
          a[p] ||
          end(a) ||
          side(moves.length) !== 1
        )
          return;
        moves.push(p);
        a[p] = 1;
        while (side(moves.length) === 2 && !end(a) && moves.length < 361) {
          const q = choose(a);
          moves.push(q);
          a[q] = 2;
        }
        sync();
      };
      canvas.onclick = (e) => {
        const x = Math.round((e.offsetX * 20) / canvas.clientWidth) - 1,
          y = Math.round((e.offsetY * 20) / canvas.clientHeight) - 1;
        if (x >= 0 && x < 19 && y >= 0 && y < 19) play(y * 19 + x);
      };
      canvas.onkeydown = (e) => {
        const d: Record<string, number> = {
          ArrowUp: -19,
          ArrowDown: 19,
          ArrowLeft: -1,
          ArrowRight: 1,
          Enter: 0,
          " ": 0,
        };
        if (!(e.key in d)) return;
        e.preventDefault();
        if (!d[e.key]) play(cursor);
        cursor = Math.max(0, Math.min(360, cursor + d[e.key]));
        draw();
      };
      canvas.onfocus = canvas.onblur = draw;
      range.oninput = () => {
        stop();
        draw();
      };
      const undo = button(t("悔棋", "Undo"), () => {
        if(moves.length<=floor)return;
        while (moves.length>floor && side(moves.length - 1) === 2) moves.pop();
        moves.pop();
        sync();
      });
      const playback=button(t("回放 / 暂停", "Replay / pause"), () => {
        if (this.timer) {
          stop();
          return;
        }
        if (!moves.length) return;
        if (+range.value === moves.length) range.value = "0";
        draw();
        this.timer = window.setInterval(() => {
          range.stepUp();
          draw();
          if (+range.value === moves.length) stop();
        }, 750/Number(speed.value));
      });
      speed.onchange=()=>{if(this.timer){stop();playback.click()}}
      const turns = [-1,1].map(d=>button(d===1?t("下一回合","Next turn"):t("上一回合","Prev turn"),()=>{
        const n=+range.value
        seek(d===1?n+(n%2?2:1):n-(n%2?2:1))
      }))
      const restart = button(t("重开", "Reset"), () => {
        if (game >= 0) {
          stop();
          range.value = "0";
          draw();
          return;
        }
        floor=0; moves = [];
        sync();
      });
      const steps = [-1, 1].map(d=>
        button(d === 1 ? "＋1" : "−1", () => {
          stop();
          range.stepUp(d);
          draw();
        }));
      const toggle = button(t("威胁线", "Threats"), () => {
        threats = !threats;
        toggle.setAttribute("aria-pressed", String(threats));
        draw();
      });
      const policy = button(t("策略热点", "Policy"), () => {
        heat = !heat;
        policy.setAttribute("aria-pressed", String(heat));
        draw();
      });
      toggle.setAttribute("aria-pressed", "true");
      policy.setAttribute("aria-pressed", "true");
      speed.hidden = policy.hidden = true;
      const panel = el("div")
      panel.className = "six-panel"
      const row = (...items: HTMLElement[]) => {
        const line = document.createElement("div")
        line.className = "six-row"
        line.append(...items)
        panel.append(line)
      }
      row(menu, speed, restart, undo)
      row(out, hover)
      panel.append(range)
      row(turns[0], steps[0], playback, steps[1], turns[1])
      row(policy, toggle)
      panel.append(box.querySelector(".search-log")!)
      const reading = el("small")
      reading.textContent = t("换手后，模型有时也看好新的行棋方，折线就会来回跳。+0.8 不能读成黑方有 80% 的胜率。","The model may favor whoever moves next, producing sharp swings between turns. +0.8 does not mean an 80% chance of winning.")
      panel.append(legend, caption, chart, reading, keys)
      row(branch, share)
      menu.onchange = () => {
        if (game < 0) saved = moves;
        game = menu.selectedIndex - 1;
        moves = game < 0 ? saved : games[game].frames.map((f) => f[0]);
        undo.hidden = game >= 0;
        speed.hidden = policy.hidden = game < 0;
        sync();
        if (game >= 0) {
          keys.replaceChildren(new Option(t("关键局面 · 落点与首选不同","Key positions · changed move"),""))
          games[game].frames.forEach(([p,,top],i)=>{
            if(p!==top[0][0])keys.add(new Option("#"+(i+1)+"　"+coord(top[0][0])+" → "+coord(p),String(i)))
          })
          range.value = String(Math.min(7, moves.length));
          draw();
        }
      };
      sync();
      fetch("/assets/projects/six.json")
        .then((r) => r.json())
        .then((data) => {
          games = data;
          for (const pair of ["A × A", "A × B", "B × A", "B × B"])
            menu.add(
              new Option(
                t("复盘 · 黑 × 白　", "Replay · Black × White　") + pair,
              ),
            );
          if (!moves.length && params.get("play")!=="1") {
            const id=Number(params.get('game')??1)
            menu.selectedIndex = games[id]?id+1:2;
            menu.onchange!(new Event("change"));
            if(params.has("ply"))seek(Math.trunc(Number(params.get("ply"))||0))
          }
        })
        .catch(
          () => (legend.textContent = t("棋谱暂不可用", "Replays unavailable")),
        );
      return;
    }
  }
}
if (!customElements.get("project-lab"))
  customElements.define("project-lab", ProjectLab);
