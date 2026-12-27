export const labs = {
  algorithms: [
    ["dinic", "Dinic 最大流", "Dinic’s algorithm"],
    ["beats", "线段树 Beats", "Segment Tree Beats"],
    ["sam", "后缀自动机", "Suffix automaton"],
    ["lct", "动态树 LCT", "Link-cut tree"],
    ["rollback", "可回滚并查集", "Rollback DSU"],
    ["persistent-tree", "主席树", "Persistent segment tree"],
    ["cdq", "CDQ 三维偏序", "CDQ dominance"],
    ["ac", "AC 自动机", "Aho–Corasick"],
    ["mcmf", "最小费用最大流", "Min-cost max flow"],
    ["ntt", "数论变换 NTT", "Number theoretic transform"],
    ["slope-dp", "斜率优化 DP", "Convex hull trick"],
  ],
  statistics: [
    ["roc", "分类阈值与误判代价", "Classification costs"],
    ["simpson", "辛普森悖论", "Simpson’s paradox"],
    ["anscombe", "安斯库姆四重奏", "Anscombe’s quartet"],
    ["clt", "中心极限定理", "Central limit theorem"],
    ["confidence", "置信区间", "Confidence intervals"],
    ["multiple-testing", "多重检验", "Multiple testing"],
    ["bayes", "贝叶斯更新", "Bayesian updating"],
    ["regression", "偏差与方差", "Bias and variance"],
  ],
};
export type Topic = keyof typeof labs;
export const posts = {
  algorithms: "algorithm-notebook",
  statistics: "statistical-field-station",
};
export function paths() {
  return (Object.keys(labs) as Topic[]).flatMap((topic) =>
    labs[topic].map(([id], index) => ({
      params: { demo: topic + "/" + id },
      props: { topic, index },
    })),
  );
}
