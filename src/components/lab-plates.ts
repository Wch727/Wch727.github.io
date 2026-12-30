// Small vector diagrams for the index, in a common 320 × 132 viewport.
export function plate(id: string) {
  let s = "";
  const ink = "currentColor",
    hot = "var(--signal)",
    base = "var(--tile)";
  const seq = (n: number, f: (i: number) => void) => {
    for (let i = 0; i < n; i++) f(i);
  };
  function path(
    d: string,
    color = ink,
    w = 1.7,
    opacity = 1,
    dash = false,
    fill = "none",
  ) {
    s +=
      '<path d="' +
      d +
      '" stroke="' +
      color +
      '" stroke-width="' +
      w +
      '" fill="' +
      fill +
      '" opacity="' +
      opacity +
      '" ' +
      (dash ? 'stroke-dasharray="4 5"' : "") +
      "/>";
  }
  const line = (
    x: number,
    y: number,
    u: number,
    v: number,
    c = ink,
    o = 1,
    d = false,
  ) => path("M" + x + " " + y + "L" + u + " " + v, c, 1.8, o, d);
  function dot(
    x: number,
    y: number,
    r: number,
    color = ink,
    o = 1,
    fill = color,
  ) {
    s +=
      '<circle cx="' +
      x +
      '" cy="' +
      y +
      '" r="' +
      r +
      '" stroke="' +
      color +
      '" stroke-width="2" opacity="' +
      o +
      '" fill="' +
      fill +
      '"/>';
  }
  function label(x: number, y: number, str: string, color = ink) {
    s +=
      '<text x="' +
      x +
      '" y="' +
      y +
      '" font-size="13" text-anchor="middle" fill="' +
      color +
      '">' +
      str +
      "</text>";
  }
  function network(nodes: number[][], edges: number[][], active: number[]) {
    edges.forEach(([i, j, mode]) => {
      const [x, y] = nodes[i],
        [u, v] = nodes[j];
      const a = Math.atan2(v - y, u - x),
        r = active.includes(i) && active.includes(j);
      const c = r ? ink : mode ? hot : ink;
      line(x, y, u, v, c, r ? 1 : 0.55, !!mode);
      if (id === "dinic" || id === "sam" || id === "ac" || id === "mcmf") {
        const m = u - 13 * Math.cos(a),
          n = v - 13 * Math.sin(a);
        for (const b of [a - 0.52, a + 0.52])
          line(m, n, m - 5 * Math.cos(b), n - 5 * Math.sin(b), c);
      }
    });
    nodes.forEach(([x, y], i) => {
      const on = active.includes(i);
      dot(x, y, 9, on ? ink : ink, 1, on ? ink : base);
      if (on) dot(x, y, 2, base);
    });
  }
  const curve = (fn: (x: number) => number, c = ink, o = 1, dash = false) => {
    let d = "";
    seq(71, (i) => {
      d +=
        (i ? "L" : "M") +
        (41 + i * 3.4) +
        " " +
        (109 - 80 * fn(i / 70)).toFixed(2);
    });
    path(d, c, 2, o, dash);
  };
  switch (id) {
    case "dinic":
      network(
        [
          [42, 66],
          [119, 27],
          [119, 105],
          [201, 27],
          [201, 105],
          [278, 66],
        ],
        [
          [0, 1],
          [0, 2],
          [1, 3],
          [1, 4],
          [2, 3],
          [3, 5],
          [4, 5],
        ],
        [0, 1, 3, 5],
      );
      label(81, 34, "1");
      label(160, 19, "1");
      label(239, 34, "1");
      break;
    case "beats": {
      const vals = [8, 3, 8, 2, 7, 4, 5, 1];
      vals.forEach((v, i) => {
        const x = 46 + 30 * i;
        path("M" + x + " 110v-" + v * 11, ink, 17, 0.22);
        path("M" + x + " 110v-" + Math.min(v, 5) * 11, ink, 17, 0.86);
      });
      line(26, 55, 280, 55, hot, 1, true);
      label(293, 59, "5", hot);
      break;
    }
    case "sam":
      network(
        [
          [43, 80],
          [121, 80],
          [199, 80],
          [277, 80],
          [121, 28],
        ],
        [
          [0, 1],
          [1, 2],
          [2, 3],
          [0, 4],
          [4, 3],
        ],
        [0, 1, 2, 3],
      );
      label(82, 72, "a");
      label(160, 72, "b");
      label(238, 72, "b");
      label(75, 41, "b");
      label(193, 41, "b");
      path("M277 94Q213 144 129 38", hot, 1.6, 0.85, true);
      break;
    case "lct":
    case "persistent-tree": {
      const points = [
        [160, 21],
        [99, 62],
        [221, 62],
        [61, 105],
        [137, 105],
        [183, 105],
        [259, 105],
      ];
      if (id === "lct") {
        points[0][0] = 125;
        points[2][0] = 197;
        points[4] = [226, 22];
      }
      network(
        points,
        [
          [0, 1],
          [0, 2],
          [1, 3],
          id === "lct" ? [4, 6] : [1, 4],
          [2, 5],
          ...(id === "lct" ? [] : [[2, 6]]),
        ],
        [0, 2, 5],
      );
      break;
    }
    case "rollback":
      for (let i = 0; i < 3; i++) {
        const x = 73 + 86 * i;
        dot(x, 66, 36, ink, 0.14);
        dot(x - 14, 70, 7, ink);
        dot(x + 12, 52, 7, ink);
        line(x - 14, 70, x + 12, 52);
        dot(x + 10, 83, 7, ink);
        line(x - 14, 70, x + 10, 83);
      }
      path("M239 24 Q161 -4 78 24L92 11M78 24L96 27", hot);
      break;
    case "cdq":
      seq(4, (i) =>
        seq(2 ** i, (j) => {
          const w = 246 / 2 ** i;
          path(
            "M" + (41 + j * w) + " " + (27 + i * 26) + "h" + (w - 8),
            j < 2 ** i / 2 ? ink : hot,
            12,
            0.5 + i * 0.14,
          );
        }),
      );
      break;
    case "ac":
      network(
        [
          [40, 66],
          [111, 32],
          [189, 32],
          [251, 32],
          [289, 66],
          [111, 100],
          [189, 100],
          [266, 100],
        ],
        [
          [0, 1],
          [1, 2],
          [2, 3],
          [3, 4],
          [0, 5],
          [5, 6],
          [6, 7],
          [6, 1, 1],
          [7, 2, 1],
        ],
        [0, 5, 6, 7],
      );
      break;
    case "mcmf":
      network(
        [
          [52, 66],
          [156, 23],
          [156, 109],
          [268, 66],
        ],
        [
          [0, 1],
          [1, 3],
          [0, 2],
          [2, 3],
        ],
        [0, 2, 3],
      );
      label(160, 70, "Δf × c");
      break;
    case "ntt":
      seq(3, (j) =>
        seq(4, (i) => {
          const x = 53 + j * 72,
            y = 21 + i * 30;
          line(
            x,
            y,
            x + 72,
            21 + 30 * (i ^ (j === 1 ? 2 : 1)),
            i % 2 ? ink : hot,
            0.75,
          );
          line(x, y, x + 72, y, ink, 0.45);
        }),
      );
      seq(4, (j) => seq(4, (i) => dot(53 + j * 72, 21 + 30 * i, 4, ink)));
      break;
    case "slope-dp":
      seq(5, (i) => {
        const a = 0.1 + i * 0.2;
        curve(
          (x) => 0.18 + 3 * (a - 0.5) ** 2 + 6 * (a - 0.5) * (x - a),
          ink,
          0.46,
        );
        dot(41 + a * 238, 109 - 80 * (0.18 + 3 * (a - 0.5) ** 2), 4, hot);
      });
      curve((x) => 0.18 + 3 * (x - 0.5) ** 2);
      break;
    case "roc":
      line(41, 109, 279, 29, ink, 0.5, true);
      line(41, 109, 279, 109, ink, 0.6);
      line(41, 109, 41, 16, ink, 0.6);
      curve((x) => 1 - (1 - x) ** 5);
      dot(41 + 238 * 0.28, 109 - 80 * (1 - 0.72 ** 5), 5, hot);
      break;
    case "simpson":
    case "anscombe":
      seq(25, (i) => {
        const x = i / 24,
          r = Math.sin(i * 12.1) * 17;
        dot(42 + 97 * x, 48 - 20 * x + r, 2.8, ink, 0.8);
        dot(176 + 98 * x, 93 - 20 * x + r, 2.8, hot, 0.8);
      });
      if (id === "anscombe") {
        s = "";
        seq(16, (i) =>
          dot(54 + i * 14, 97 - i * 3 + 12 * Math.sin(2 * i), 3.6, ink, 0.86),
        );
        dot(213, 20, 5, hot);
        line(38, 103, 284, 41);
      } else line(37, 24, 282, 99, ink, 0.8, true);
      break;
    case "clt":
      seq(23, (i) => {
        const h = Math.round(
          78 * Math.exp(-(((i - 11) / 5) ** 2)) * (1 + 0.16 * Math.sin(i)),
        );
        path("M" + (50 + i * 10) + " 109v-" + h, ink, 8, 0.56);
      });
      curve((x) => 1.04 * Math.exp(-(((x - 0.5) * 4.8) ** 2)), hot);
      break;
    case "confidence":
      line(160, 12, 160, 120, ink, 0.6, true);
      seq(9, (i) => {
        const x = 158 + Math.sin(i * 2.1) * 47 + (i === 4 ? 26 : 0),
          y = 18 + i * 12,
          w = 54 + 6 * Math.cos(i),
          c = Math.abs(x - 160) > w ? hot : ink;
        line(x - w, y, x + w, y, c);
        dot(x, y, 2.7, c);
      });
      break;
    case "multiple-testing":
      seq(100, (i) =>
        dot(
          55 + (i % 20) * 11,
          27 + Math.floor(i / 20) * 19,
          3,
          i % 23 === 2 ? hot : ink,
          i % 23 === 2 ? 1 : 0.36,
        ),
      );
      break;
    case "bayes":
      seq(4, (i) =>
        curve(
          (x) =>
            Math.pow(x / 0.7, (7 * (i + 1)) / 2) *
            Math.pow((1 - x) / 0.3, (3 * (i + 1)) / 2),
          ink,
          0.22 + i * 0.25,
        ),
      );
      curve((x) => 4 * x * (1 - x) * 0.52, hot, 0.85, true);
      break;
    case "regression":
      curve((x) => 0.51 + 0.4 * Math.sin(Math.PI * 2 * x), hot);
      seq(35, (i) =>
        dot(
          41 + (238 * i) / 34,
          68 - 32 * Math.sin((Math.PI * i) / 17) + Math.sin(i * 5) * 16,
          2.5,
          ink,
          0.55,
        ),
      );
      path("M41 54H82V34H121V53H160V82H200V98H240V82H279");
      break;
  }
  return s;
}
