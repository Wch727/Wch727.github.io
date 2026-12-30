function editCaptions(
  box: HTMLElement,
  out: HTMLOutputElement,
  t: (zh: string, en: string) => string,
) {
  const el = <K extends keyof HTMLElementTagNameMap>(
    tag: K,
    text = "",
    p: HTMLElement = box,
  ) => {
    const e = document.createElement(tag);
    e.textContent = text;
    p.append(e);
    return e;
  };
  el(
    "p",
    t(
      "选一行回听，直接改字，再导出字幕。也可以打开自己的音视频和配套字幕，文件仅在本页读取。",
      "Replay a line, edit it and export. Your media and caption files stay on this page.",
    ),
  );
  const media = el("video");
  media.controls = true;
  media.preload = "metadata";
  const wave = el("canvas");
  wave.width = 1000;
  wave.height = 136;
  const pen = wave.getContext("2d")!;
  let peaks: number[] = [];
  const paint = () => {
    pen.clearRect(0, 0, 1000, 136);
    peaks.forEach((v, i) => {
      pen.fillStyle =
        i / 250 < media.currentTime / media.duration ? "#af5138" : "#245958";
      pen.fillRect(4 * i, 68 - v, 3, v * 2);
    });
  };
  async function decode(data: ArrayBuffer, url: string) {
    try {
      const decoded = await new OfflineAudioContext(
        1,
        1,
        16000,
      ).decodeAudioData(data);
      if (media.src !== url) return;
      const values = decoded.getChannelData(0);
      peaks = Array.from({ length: 250 }, (_, i) => {
        let max = 0;
        for (
          let j = Math.floor((i * values.length) / 250);
          j < Math.floor(((i + 1) * values.length) / 250);
          j++
        )
          max = Math.max(max, Math.abs(values[j]));
        return Math.min(65, 2 + max * 90);
      });
      wave.hidden = false;
      paint();
    } catch {
      if (media.src === url) wave.hidden = true;
    }
  }
  wave.onclick = (e) => {
    if (Number.isFinite(media.duration)) {
      endAt = Infinity;
      media.currentTime = (media.duration * e.offsetX) / wave.clientWidth;
    }
  };
  const now = el("strong"),
    list = el("div");
  list.className = "caption-lines";
  const controls = el("div");
  let source = "",
    endAt = Infinity,
    selection = -1,
    custom = false;
  let cues = [
    { start: 0, end: 2.634, text: "It was raining when I left." },
    { start: 2.634, end: 5.473, text: "By the time I got to school," },
    { start: 5.473, end: 7.563, text: "the sun was out." },
  ];
  const stamp = (time: number) =>
    new Date(Math.round(time * 1000)).toISOString().slice(11, 23);
  function sync() {
    paint();
    const time = media.currentTime;
    if (time >= endAt) {
      media.pause();
      endAt = Infinity;
    }
    const active = cues.findIndex((c) => time >= c.start && time < c.end);
    now.textContent = cues[active]?.text || "—";
    if (active !== selection) {
      list.children[selection]?.classList.remove("playing");
      list.children[active]?.classList.add("playing");
      selection = active;
    }
  }
  media.ontimeupdate = sync;
  const draw = () => {
    list.replaceChildren();
    selection = -1;
    cues.forEach((cue, i) => {
      const row = el("div", "", list);
      const play = el(
        "button",
        "▶ " + stamp(cue.start).slice(cue.start >= 3600 ? 0 : 3, 8),
        row,
      );
      play.title = stamp(cue.start) + " – " + stamp(cue.end);
      play.onclick = () => {
        media.currentTime = cue.start;
        endAt = cue.end;
        void media.play().catch(() => {
          out.value = t("请先加载可播放的媒体", "Load playable media first");
        });
      };
      const text = el("textarea", "", row);
      text.value = cue.text;
      text.rows = 2;
      text.setAttribute("aria-label", t("字幕 ", "Cue ") + (i + 1));
      text.oninput = () => {
        cue.text = text.value;
        sync();
      };
    });
    sync();
  };
  function file(name: string, accept: string) {
    const label = el("label", name),
      input = el("input", "", label);
    input.type = "file";
    input.accept = accept;
    label.className = "file-field";
    return input;
  }
  const local = file(t("本地媒体", "Media"), "audio/*,video/*");
  const captions = file(t("本地字幕", "Captions"), ".srt,.vtt");
  local.onchange = () => {
    const f = local.files?.[0];
    if (!f) return;
    media.pause();
    endAt = Infinity;
    if (source) URL.revokeObjectURL(source);
    source = URL.createObjectURL(f);
    media.src = source;
    media.classList.toggle("audio-only", f.type.startsWith("audio"));
    wave.hidden = true;
    peaks = [];
    if (f.size < 20000000 && f.type.startsWith("audio")) {
      const url = source;
      void f.arrayBuffer().then((data) => decode(data, url));
    }
    if (!custom) {
      cues = [];
      draw();
    }
    out.value = t(
      "已打开本地媒体。请配合 SRT / VTT 使用，网页不执行语音识别。",
      "Local media loaded. Open matching SRT / VTT. No speech recognition runs here.",
    );
  };
  captions.onchange = async () => {
    const f = captions.files?.[0];
    if (!f) return;
    const seconds = (s: string) =>
      s
        .replace(",", ".")
        .split(":")
        .reduce((v, x) => 60 * v + Number(x), 0);
    const rows = (await f.text())
      .replace(/\r/g, "")
      .split(/\n[ \t]*\n/)
      .flatMap((block) => {
        const m = block.match(
          /^(\d[\d:.,]*)\s*-->\s*(\d[\d:.,]*)[^\n]*\n([\s\S]+)/m,
        );
        if (!m) return [];
        const start = seconds(m[1]),
          end = seconds(m[2]);
        return start >= 0 && end > start && end < 86400
          ? [{ start, end, text: m[3].trim() }]
          : [];
      });
    if (!rows.length) {
      out.value = t("没有找到有效的时间段", "No valid cues");
      return;
    }
    media.pause();
    endAt = Infinity;
    custom = true;
    cues = rows;
    draw();
    out.value =
      rows.length +
      t(
        " 条字幕已载入，编辑后请导出保存。",
        " cues loaded. Export to save your edits.",
      );
  };
  for (const ext of ["SRT", "VTT"]) {
    el("button", "↓ " + ext, controls).onclick = () => {
      const fmt = (s: number) =>
        ext === "SRT" ? stamp(s).replace(".", ",") : stamp(s);
      const rows = cues.filter((c) => c.text.trim());
      if (!rows.length) {
        out.value = t("请先载入字幕", "Load captions first");
        return;
      }
      const txt =
        (ext === "VTT" ? "WEBVTT\n\n" : "") +
        rows
          .map(
            (c, i) =>
              i +
              1 +
              "\n" +
              fmt(c.start) +
              " --> " +
              fmt(c.end) +
              "\n" +
              c.text.trim(),
          )
          .join("\n\n") +
        "\n";
      const a = document.createElement("a");
      a.href = URL.createObjectURL(
        new Blob([txt], { type: "text/plain;charset=utf-8" }),
      );
      a.download = "review." + ext.toLowerCase();
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 30000);
    };
  }
  el("button", t("连续播放", "Play all"), controls).onclick = () => {
    endAt = Infinity;
    media.currentTime = 0;
    void media.play().catch(() => {
      out.value = t("媒体无法播放", "Cannot play this file");
    });
  };
  media.className = "audio-only";
  media.src = "/assets/projects/rain-demo.wav";
  const example = media.src;
  void fetch(example)
    .then((res) => res.arrayBuffer())
    .then((data) => decode(data, example))
    .catch(() => {
      if (media.src === example) wave.hidden = true;
    });
  out.value = t(
    "示例使用合成英语，时间轴来自音频分段。识别中文和英文请用桌面版。",
    "Synthetic sample with segment timings. Use the desktop app for speech recognition.",
  );
  draw();
  return () => {
    media.pause();
    if (source) URL.revokeObjectURL(source);
  };
}
import samples from "../data/terminal-samples.json";
import "./experiments.css";
type Farm = [
  number,
  string,
  number[],
  number[][],
  string[],
  string[][],
  string[][],
];
type Replay = { names: string[]; keys: string[]; frames: Farm[][] };
export function mountExperiment(
  kind: string,
  box: HTMLElement,
  out: HTMLOutputElement,
  t: (zh: string, en: string) => string,
) {
  box.classList.add("experiment");
  const add = <K extends keyof HTMLElementTagNameMap>(
    tag: K,
    text = "",
    parent: HTMLElement = box,
  ) => {
    const e = document.createElement(tag);
    e.textContent = text;
    parent.append(e);
    return e;
  };
  function btn(text: string, fn: () => void, parent = box) {
    const b = add("button", text, parent);
    b.onclick = fn;
    return b;
  }
  function range(name: string, min: number, max: number, start: number) {
    const row = add("label", name),
      input = add("input", "", row),
      num = add("b", "", row);
    Object.assign(input, { type: "range", min, max, value: start });
    num.textContent = String(start);
    input.addEventListener("input", () => (num.textContent = input.value));
    return input;
  }
  const pretty = (n: number) => n.toLocaleString("en-US");
  if (kind === "video-transcriber") return editCaptions(box, out, t);
  if (kind === "claude-statusline") {
    add(
      "p",
      t(
        "六组测试输入运行 status-line.py 的前两行输出。试试从 70% 跨到 71%。",
        "Two lines captured from status-line.py with six test inputs. Compare 70% and 71%.",
      ),
    );
    const pre = add("pre"),
      controls = add("div"),
      details = add("details");
    add("summary", t("查看输入 JSON", "Input JSON"), details);
    const data = add("pre", "", details);
    const colors: Record<string, string> = {
      31: "#ff9387",
      32: "#99e098",
      33: "#f9d276",
      35: "#ed9bf8",
      36: "#82dcff",
      97: "#eff4fc",
      2: "#8ca0b1",
    };
    samples.forEach(({ input, lines }, i) => {
      const b = btn(
        input.context_window.used_percentage + "%",
        () => {
          controls
            .querySelectorAll("button")
            .forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
          pre.replaceChildren();
          for (const line of lines) {
            let color = "";
            for (const part of line.split(/(\x1b\[[0-9;]+m)/)) {
              if (part.startsWith("\x1b"))
                color = colors[part.slice(2, -1).split(";").pop()!] || "";
              else add("span", part, pre).style.color = color;
            }
            pre.append("\n");
          }
          data.textContent = JSON.stringify(input, null, 2);
          out.value = t(
            "上下文超过 70% 时显示剩余比例，超过 90% 标红。缓存命中率另行着色。",
            "Yellow above 70%, red above 90%. Cache hit rate uses its own scale.",
          );
        },
        controls,
      );
      if (i === 2) b.click();
    });
    return;
  }
  if (kind === "sonata-notes") {
    add(
      "p",
      t(
        "校准时，32 次直接回答中有几次答对？推理时，适配器又给出了多高的预测？两个值可以不同。",
        "Calibration uses 32 direct samples. At inference the adapter predicts a score. These values can differ.",
      ),
    );
    const correct = range(t("答对次数", "Correct"), 0, 32, 12);
    const cells = add("div");
    cells.className = "trials";
    for (let i = 0; i < 32; i++) add("i", "", cells);
    const target = add("p");
    const score = range(t("预测分数 %", "Score %"), 0, 100, 30);
    const threshold = range(t("路由阈值 %", "Cutoff %"), 0, 100, 30);
    const route = add("strong");
    const draw = () => {
      const n = +correct.value,
        p = +score.value / 100,
        s = n / 32;
      Array.from(cells.children).forEach((e, i) =>
        e.classList.toggle("hit", i < n),
      );
      target.textContent =
        t("训练目标", "Training target") + "  s(q) = " + n + " / 32 = " + s;
      const direct = +score.value > +threshold.value;
      route.textContent =
        p.toFixed(2) +
        (direct ? " > " : " ≤ ") +
        (+threshold.value / 100).toFixed(2) +
        "  →  " +
        (direct
          ? t("直接作答", "Answer directly")
          : t("开启思考", "Think first"));
      out.value =
        t("预测与目标之差 ", "Prediction − target ") +
        (p - s).toFixed(4) +
        "\n" +
        t(
          "复现默认阈值为 0.30。分数由你指定，未运行 Qwen3-8B。",
          "Default cutoff 0.30. User-supplied scores, no model execution.",
        );
    };
    correct.oninput = score.oninput = threshold.oninput = draw;
    btn(t("刚好等于阈值", "At cutoff"), () => {
      score.value = threshold.value;
      score.dispatchEvent(new Event("input"));
    });
    btn(t("恢复默认阈值", "Reset cutoff"), () => {
      threshold.value = "30";
      threshold.dispatchEvent(new Event("input"));
    });
    draw();
    return;
  }
  if (kind === "statistical-field-station") {
    add(
      "p",
      t(
        "第 10 章 · 漏报比误报贵时，决策线该往哪边移？分数达到阈值判为正类，同分样本一起移动。",
        "Chapter 10 · How should a threshold move when misses cost more? Scores at or above the cutoff are positive. Ties move together.",
      ),
    );
    const preset = add("select");
    preset.setAttribute("aria-label", t("样本分布", "Sample mix"));
    for (const name of [
      t("正负均衡", "Balanced"),
      t("少数正例", "Rare positives"),
      t("大量同分", "Many ties"),
    ])
      preset.add(new Option(name));
    const threshold = range(t("阈值 %", "Cutoff %"), 0, 101, 50);
    const cost = range(t("漏报代价", "Miss cost"), 1, 20, 4);
    const plot = add("canvas");
    plot.width = 1000;
    plot.height = 470;
    plot.setAttribute("aria-label", "ROC · TP FP FN TN");
    const ctx = plot.getContext("2d")!;
    const metrics = add("strong");
    const pr=add('canvas')
    pr.width=960;pr.height=280;pr.setAttribute('aria-label','Precision–Recall')
    const chart=pr.getContext('2d')!;
    let optimum = 50;
    btn(t("应用最低代价阈值", "Apply minimum-cost cutoff"), () => {
      threshold.value = String(optimum);
      threshold.dispatchEvent(new Event("input"));
    });
    const draw = () => {
      const positives = preset.selectedIndex === 1 ? 20 : 100;
      const scores = Array.from({ length: 200 }, (_, i) => {
        const pos = i < positives;
        const raw =
          (pos ? 25 : 0) +
          (75 * (((i * 137) % 211) / 211 + ((i * 89) % 197) / 197)) / 2;
        return {
          pos,
          v:
            preset.selectedIndex === 2
              ? Math.round(raw / 25) * 25
              : Math.round(raw),
        };
      });
      const count = (h: number) => {
        let tp = 0,
          fp = 0;
        for (const row of scores)
          if (row.v >= h) {
            if (row.pos) tp++;
            else fp++;
          }
        const fn = positives - tp,
          tn = scores.length - positives - fp;
        return {
          tp,
          fp,
          fn,
          tn,
          h,
          x: fp / (fp + tn),
          y: tp / positives,
          loss: fp + fn * Number(cost.value),
        };
      };
      const points = Array.from({ length: 102 }, (_, i) => count(101 - i));
      const best = points.reduce((a, b) => (b.loss < a.loss ? b : a));
      optimum = best.h;
      const m = count(+threshold.value);
      const precision=(p:typeof m)=>p.tp+p.fp?p.tp/(p.tp+p.fp):1
      const ap=points.slice(1).reduce((v,p,i)=>v+(p.y-points[i].y)*precision(p),0)
      chart.clearRect(0,0,960,280)
      chart.font='26px Georgia';chart.fillStyle='#244144'
      chart.fillText("Precision",12,35);chart.fillText("Recall",808,267)
      chart.fillText("AP  "+ap.toFixed(3),730,35)
      chart.strokeStyle='#9c998e';chart.lineWidth=2;chart.strokeRect(65,54,800,180)
      chart.fillRect(65,234-180*positives/scores.length,800,1)
      chart.beginPath();chart.strokeStyle='#28676b';chart.lineWidth=4
      for (const p of points)chart.lineTo(65+800*p.y,234-180*precision(p))
      chart.stroke()
      if(m.tp+m.fp){chart.fillStyle='#b64429';chart.beginPath();chart.arc(65+800*m.y,234-180*precision(m),9,0,Math.PI*2);chart.fill()}
      const auc = points
        .slice(1)
        .reduce(
          (v, p, i) => v + ((p.x - points[i].x) * (p.y + points[i].y)) / 2,
          0,
        );
      ctx.clearRect(0, 0, 1000, 470);
      ctx.font = "29px Georgia";
      ctx.fillStyle = "#244144";
      ctx.fillText("ROC     AUC " + auc.toFixed(3), 64, 46);
      ctx.strokeStyle = "#9c998e";
      ctx.lineWidth = 2;
      ctx.strokeRect(66, 75, 345, 325);
      ctx.beginPath();
      ctx.moveTo(66, 400);
      ctx.lineTo(411, 75);
      ctx.stroke();
      ctx.strokeStyle = "#28676b";
      ctx.lineWidth = 5;
      ctx.beginPath();
      for (const p of points) ctx.lineTo(66 + p.x * 345, 400 - p.y * 325);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(66 + m.x * 345, 400 - m.y * 325, 11, 0, Math.PI * 2);
      ctx.fillStyle = "#b64429";
      ctx.fill();
      ctx.fillStyle = "#244144";
      ctx.fillText(
        "FPR " + m.x.toFixed(2) + "   TPR " + m.y.toFixed(2),
        66,
        445,
      );
      [m.tp, m.fn, m.fp, m.tn].forEach((v, i) => {
        const x = 505 + (i % 2) * 224,
          y = 75 + Math.floor(i / 2) * 166;
        ctx.fillStyle = i === 0 || i === 3 ? "#28605d" : "#9e4b39";
        ctx.fillRect(x, y, 214, 156);
        ctx.fillStyle = "white";
        ctx.font = "32px Georgia";
        ctx.fillText(["TP", "FN", "FP", "TN"][i], x + 23, y + 48);
        ctx.font = "58px Georgia";
        ctx.fillText(String(v), x + 23, y + 121);
      });
      const pct = (x: number) =>
        Number.isFinite(x) ? (100 * x).toFixed(1) + "%" : "—";
      metrics.textContent =
        "Precision " +
        pct(m.tp / (m.tp + m.fp)) +
        "   ·   Recall " +
        pct(m.y) +
        "   ·   F1 " +
        pct((2 * m.tp) / (2 * m.tp + m.fp + m.fn));
      out.value =
        t("当前代价", "Cost") +
        " = " +
        m.fp +
        " + " +
        cost.value +
        " × " +
        m.fn +
        " = " +
        m.loss +
        "\n" +
        t("样本内最低代价 ", "Minimum on this sample ") +
        best.loss +
        t("，对应阈值 ", " at ") +
        (best.h / 100).toFixed(2) +
        "\n" +
        t(
          "200 个固定演示样本。误报代价为 1。101% 表示全部判负。阈值改变红点位置，不改变 AUC。",
          "200 synthetic samples. False alarm cost = 1. 101% rejects all. The red point moves, AUC stays fixed.",
        );
    };
    threshold.oninput = cost.oninput = preset.onchange = draw;
    draw();
    return;
  }
  if (kind === "kaggriculture-agent") {
    add(
      "p",
      t(
        "本地对照评测 · seed 32000 · 两个对照策略交换席位，各跑满 720 回合。切换场次时保留同一时刻。",
        "Local benchmark · seed 32000 · Two reference agents, 720 turns per match. Swap seats at the same turn.",
      ),
    );
    const select = add("select");
    select.setAttribute("aria-label", t("选择场次", "Match"));
    select.add(new Option("01   soilrain   /   2945farm", "ab"));
    select.add(new Option("02   2945farm   /   soilrain", "ba"));
    const title = add("strong");
    const canvas = add("canvas");
    canvas.width = 1000;
    canvas.height = 735;
    const ctx = canvas.getContext("2d")!;
    const timeline = range(t("回合", "Turn"), 0, 719, 230);
    const row = add("div");
    let replay: Replay | undefined,
      timer = 0,
      controller = new AbortController();
    const pause = () => {
      clearInterval(timer);
      timer = 0;
      play.textContent = t("播放", "Play");
    };
    const jump = (n: number) => {
      timeline.value = String(n);
      timeline.dispatchEvent(new Event("input"));
    };
    const play = btn(
      t("播放", "Play"),
      () => {
        if (timer) return pause();
        if (!replay) return;
        if (+timeline.value === 719) jump(0);
        play.textContent = t("暂停", "Pause");
        timer = window.setInterval(() => {
          jump(+timeline.value + 1);
          if (+timeline.value === 719) pause();
        }, 160);
      },
      row,
    );
    for (const [name, delta] of [
      ["−24", -24],
      ["−1", -1],
      ["+1", 1],
      ["+24", 24],
    ] as const)
      btn(
        name,
        () => {
          pause();
          jump(+timeline.value + delta);
        },
        row,
      );
    btn(
      t("终局", "Final"),
      () => {
        pause();
        jump(719);
      },
      row,
    );
    add(
      "p",
      t(
        "圆点为农场主，小方块为工人。曲线记录双方金币，竖线标记当前回合。",
        "Circle = farmer, squares = workers. The lines track cash balances.",
      ),
    );
    add(
      "small",
      t(
        "Ⅲ 小麦　◉ 甜瓜　♥ 草莓　▼ 胡萝卜　∿ 牧场　⌂ 鸡舍　× 杂草",
        "Ⅲ Wheat · ◉ Melon · ♥ Strawberry · ▼ Carrot · ∿ Pasture · ⌂ Coop · × Weed",
      ),
    );
    const info = add("div");
    info.className = "farm-info";
    const details = add("details");
    add(
      "summary",
      t("工人指令与市场订单", "Worker actions & market orders"),
      details,
    );
    const log = add("pre", "", details);
    const colors: Record<string, string> = {
      EMPTY: "#decdad",
      LOCKED: "#cec9bb",
      PASTURE: "#89b378",
      WHEAT: "#e7b253",
      MELON: "#52886a",
      WEED: "#9a9371",
      STRAWBERRY: "#cd6569",
      COOP: "#b47d58",
      CARROT: "#e48341",
    };
    const draw = () => {
      if (!replay) return;
      const { frames, names, keys } = replay,
        n = +timeline.value,
        frame = frames[n];
      const max = Math.max(...frames.flatMap((f) => f.map((a) => a[0])));
      title.textContent =
        t("第 ", "Day ") +
        (Math.floor(n / 24) + 1) +
        t(" 天　", "   ") +
        String(n % 24).padStart(2, "0") +
        ":00   ·   " +
        t("金币差 ", "P1 − P2 ") +
        pretty(frame[0][0] - frame[1][0]);
      ctx.clearRect(0, 0, 1000, 735);
      info.replaceChildren();
      log.textContent = "";
      frame.forEach(
        ([money, tiles, farmer, hands, action, market, workers], i) => {
          const x = 24 + i * 504,
            color = i ? "#aa462e" : "#17575d";
          ctx.fillStyle = color;
          ctx.font = "bold 31px Georgia";
          ctx.fillText(names[i] + "    " + pretty(money), x, 44);
          Array.from(tiles).forEach((code, k) => {
            const key = keys[code.charCodeAt(0) - 65],
              left = x + (k % 10) * 45,
              top = 65 + Math.floor(k / 10) * 45;
            ctx.fillStyle = colors[key];
            ctx.fillRect(left, top, 42, 42);
            ctx.fillStyle = "#fff9dc";
            ctx.font = "24px Georgia";
            ctx.fillText(
              (
                {
                  COOP: "⌂",
                  WHEAT: "Ⅲ",
                  MELON: "◉",
                  CARROT: "▼",
                  STRAWBERRY: "♥",
                  PASTURE: "∿",
                  WEED: "×",
                } as Record<string, string>
              )[key] || "",
              left + 10,
              top + 29,
            );
          });
          ctx.fillStyle = color;
          for (const [x1, y1] of hands)
            ctx.fillRect(x + x1 * 45 + 3, 68 + y1 * 45, 11, 11);
          ctx.beginPath();
          ctx.arc(
            x + farmer[0] * 45 + 23,
            88 + farmer[1] * 45,
            14,
            0,
            Math.PI * 2,
          );
          ctx.fill();
          ctx.strokeStyle = "white";
          ctx.lineWidth = 3;
          ctx.stroke();
          ctx.strokeStyle = color;
          ctx.beginPath();
          frames.forEach((f, j) =>
            ctx.lineTo(24 + (949 * j) / 719, 705 - (160 * f[i][0]) / max),
          );
          ctx.stroke();
          const div = add("div", "", info);
          add("b", names[i], div);
          add("p", action.join(" "), div);
          add(
            "small",
            t("工人 ", "Workers ") +
              hands.length +
              t(" · 订单 ", " · Orders ") +
              market.length,
            div,
          );
          log.textContent +=
            names[i] +
            "\n" +
            workers.map((a, j) => j + 1 + "  " + a.join(" ")).join("\n") +
            "\n" +
            market.map((a) => "↳ " + a.join(" ")).join("\n") +
            "\n";
        },
      );
      ctx.fillStyle = "#5a4735";
      ctx.fillRect(24 + (949 * n) / 719, 535, 3, 180);
      out.value =
        t("最终金币  ", "Final balances  ") +
        names
          .map((name, i) => name + " " + pretty(frames[719][i][0]))
          .join("  ·  ");
    };
    timeline.oninput = draw;
    const load = async () => {
      pause();
      controller.abort();
      controller = new AbortController();
      const signal = controller.signal;
      replay = undefined;
      title.textContent = t("读取对局…", "Loading…");
      info.replaceChildren();
      log.textContent = "";
      out.value = "";
      ctx.clearRect(0, 0, 1000, 735);
      try {
        const r = await fetch(
          "/assets/projects/replay-32000-" + select.value + ".json",
          { signal },
        );
        if (!r.ok) throw Error();
        const game = await r.json();
        if (!signal.aborted) {
          replay = game;
          draw();
        }
      } catch {
        if (!signal.aborted)
          title.textContent = t(
            "读取失败，请重新选择场次",
            "Select a match to retry",
          );
      }
    };
    select.onchange = load;
    void load();
    return () => {
      pause();
      controller.abort();
    };
  }
}
