type Translate = (zh: string, en: string) => string;
export type State = {
  len: number;
  link: number;
  next: Record<string, number>;
  copy: number;
  end: number;
};
export type Step = {
  states: State[];
  index: number;
  cur: number;
  p: number;
  q: number;
  clone: number;
  line: number;
  title: string;
  note: string;
  focus: number;
  edge?: [number, string];
  done: boolean;
};
export const code = [
  "tot = last = 1;",
  "cur = ++tot; len[cur] = len[last] + 1;",
  "p = last;",
  "while (p && !nxt[p][c]) {",
  "  nxt[p][c] = cur; p = link[p];",
  "}",
  "if (!p) link[cur] = 1;",
  "else {",
  "  q = nxt[p][c];",
  "  if (len[p]+1 == len[q]) link[cur] = q;",
  "  else {",
  "    clone = ++tot;",
  "    len[clone] = len[p]+1;",
  "    link[clone] = link[q]; siz[clone] = 0;",
  "    copy(nxt[q], nxt[q]+26, nxt[clone]);",
  "    while (p && nxt[p][c] == q) {",
  "      nxt[p][c] = clone; p = link[p];",
  "    }",
  "    link[q] = link[cur] = clone;",
  "  }",
  "}",
  "last = cur;",
];
export function buildSam(str: string, t: Translate) {
  const states: State[] = Array.from({ length: 2 }, () => ({
    len: 0,
    link: 0,
    next: {},
    copy: 0,
    end: 0,
  }));
  const steps: Step[] = [];
  let last = 1,
    index = 0,
    cur = 1,
    p = 0,
    q = 0,
    clone = 0;
  function save(
    line: number,
    title: string,
    note: string,
    focus = cur,
    edge?: [number, string],
  ) {
    steps.push({
      states: structuredClone(states),
      index,
      cur,
      p,
      q,
      clone,
      line,
      title,
      note,
      focus,
      edge,
      done: line === 0 || line === 21,
    });
  }
  save(
    0,
    t("初始化", "Initialize"),
    t(
      "根节点为 1，编号 0 表示空指针。",
      "State 1 is the root. Zero is the null pointer.",
    ),
  );
  for (const c of str) {
    index++;
    p = last;
    q = clone = 0;
    cur = states.length;
    states.push({
      len: states[last].len + 1,
      link: 0,
      next: {},
      copy: 0,
      end: index,
    });
    save(
      1,
      t("读入字符 ", "Append ") + c,
      t("新状态代表当前前缀 ", "The new state represents ") +
        str.slice(0, index) +
        ".",
    );
    while (p && !states[p].next[c]) {
      const old = p;
      states[p].next[c] = cur;
      p = states[p].link;
      save(
        4,
        old + " —" + c + "→ " + cur,
        t(
          "补上缺失的转移，沿后缀链接继续检查。",
          "Add a missing transition and follow the suffix link.",
        ) +
          " p = " +
          p,
        cur,
        [old, c],
      );
    }
    if (!p) {
      states[cur].link = 1;
      save(
        6,
        "link[" + cur + "] = 1",
        t(
          "一路补到根，也没遇到同字符的旧边。",
          "No existing transition was found, even at the root.",
        ),
      );
    } else {
      q = states[p].next[c];
      const target = states[p].len + 1,
        actual = states[q].len;
      save(
        8,
        t("遇到已有转移", "Existing transition") +
          "  " +
          p +
          " —" +
          c +
          "→ " +
          q,
        "len[p] + 1 = " +
          target +
          (target === actual ? " = " : " < ") +
          actual +
          " = len[q]",
        q,
        [p, c],
      );
      if (target === actual) {
        states[cur].link = q;
        save(
          9,
          "link[" + cur + "] = " + q,
          t(
            "长度恰好相差 1，可以直接连接。",
            "The length increases by exactly one. Link directly to q.",
          ),
        );
      } else {
        clone = states.length;
        states.push({
          ...states[q],
          next: { ...states[q].next },
          len: target,
          copy: q,
        });
        const end = states[q].end,
          short = str.slice(end - target, end),
          long = str.slice(end - actual, end);
        save(
          14,
          t("分裂状态 ", "Split state ") + q + " → " + clone,
          t(
            "「" +
              short +
              "」现在也出现于位置 " +
              index +
              "，而「" +
              long +
              "」没有。复制 " +
              q +
              " 的出边和后缀链接，最长长度缩到 " +
              target +
              "。",
            "“" +
              short +
              "” now ends at " +
              index +
              " too, but “" +
              long +
              "” does not. Copy the transitions and link of " +
              q +
              ", shortening its maximum length to " +
              target +
              ".",
          ),
          clone,
        );
        while (p && states[p].next[c] === q) {
          const old = p;
          states[p].next[c] = clone;
          p = states[p].link;
          save(
            16,
            t("重定向转移", "Redirect transition"),
            old + " —" + c + "→ " + q + "  ⇒  " + old + " —" + c + "→ " + clone,
            clone,
            [old, c],
          );
        }
        states[q].link = states[cur].link = clone;
        save(
          18,
          "link[" + q + "] = link[" + cur + "] = " + clone,
          t(
            "原状态和新状态共享这个更短的后缀。克隆只拆分旧状态的贡献。",
            "Both states share the shorter suffix. The clone splits the original contribution.",
          ),
          clone,
        );
      }
    }
    last = cur;
    const min = states[states[cur].link].len + 1;
    save(
      21,
      t("前缀完成", "Prefix complete") + " · " + str.slice(0, index),
      t(
        "新增的不同子串是长度为 " +
          min +
          " 到 " +
          index +
          " 的后缀，共 " +
          (index - min + 1) +
          " 个。",
        "Suffixes of length " +
          min +
          " through " +
          index +
          " add " +
          (index - min + 1) +
          " distinct substrings.",
      ),
      clone || cur,
    );
  }
  return steps;
}
export function inspectState(step: Step, id: number, word: string) {
  const v = step.states[id];
  const low = step.states[v.link].len + 1;
  const strings = Array.from({ length: Math.max(0, v.len - low + 1) }, (_, j) =>
    word.slice(v.end - low - j, v.end),
  );
  const ends: number[] = [];
  if (id !== 1 && step.done)
    for (let i = v.len; i <= step.index; i++)
      if (word.slice(i - v.len, i) === strings.at(-1)) ends.push(i);
  return { strings, ends, low };
}
