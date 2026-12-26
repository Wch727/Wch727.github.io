# Hello, I'm Wangles

I'm an undergraduate at the **Gaoling School of Artificial Intelligence, Renmin University of China**. On GitHub, I go by [Wch727](https://github.com/Wch727).

Scroll to the bottom of the [archive](/en/archive/). It’s raining in the very first entry.

In May 2025, just before we graduated from high school, we were each asked to send in a photo and a paragraph about coming of age for the yearbook.

One paragraph, they said. By the time I’d written about the rain, the cherry blossoms and the empty platform after the train had gone, I’d filled a whole page. I called it [*Silent Rain, Falling Blossoms*](/en/posts/rain-and-cherry-blossoms/).

## A team called “Enter text”

In my first semester, a senior student and I built a program that plays [Connect6](/en/posts/connect6/). In December 2025, we entered it in the inaugural Beijing University Students’ “AI+” Innovation Competition. We placed **third in Connect6, in the First Prize tier**. The university [wrote about the competition](https://ai.ruc.edu.cn/xwgg/xyxw/20260313001.html).

And yes, we did fill in the team name field. We wrote “请输入文本.”

Here's what I like about Connect6. Apart from Black's opening move, you get to play two stones per turn. The first can look perfectly ordinary. Then the second lands, and suddenly you see what the first one was doing there.

To help the program spot those connections, we used a policy–value network to suggest moves and evaluate positions, then Monte Carlo tree search (MCTS) to look a few moves ahead. Its practice partner was itself. After the competition, I put together the code for training, evaluation, playing in a browser and replaying games.

I started competing in ICPC and CCPC in 2026 and took home **bronze at CCPC Leshan**. While preparing, I worked with Codex on a [C++ algorithm handbook](/en/posts/algorithm-notebook/). Each entry includes the code, when it applies and the edge cases that are easy to miss. There's a print edition for contest day, too.

## How long is a problem worth thinking about?

In a contest, that's your call. Later, while working with a senior student to reproduce [Sonata](/en/posts/sonata-notes/) on Qwen3-8B, I came across a more precise version of the question. Before the model writes a single word, can its hidden states tell us how likely it is to get the answer right if it answers straight away?

When the odds are good enough, we could skip the extra reasoning. I've put together the data collection, adapter training and evaluation pipeline. I haven't finished the final comparisons yet.

With an agent working on a long task, I find myself wondering something else. Dozens of tool calls later, out of all those lines that have scrolled past, which ones will it actually need for the next step?

I've run several agent benchmarks and built [lean-context](/en/posts/lean-context/), an OpenClaw plugin for compressing context. I archived it as an unfinished prototype. I also spent some time teaching an agent to farm in [Kaggriculture](/en/posts/kaggriculture-agent/). I wrote rules for it, tested them against an opponent, then tried letting it learn by imitating moves from previous games.

I want to learn more about reinforcement learning, agent memory and the cost of reasoning. If you asked me to pick just one to pursue, I wouldn't have an answer yet.

## It started with English homework

All I wanted from [Video Transcriber](/en/posts/video-transcriber/) was a quick transcript of a video for English class. Once I had the text, I wanted to click a timestamp, hear the original and fix it as I listened. These days it can even recover a half-edited draft I forgot to save.

Something similar happened with Claude Code. At the time, web search didn't work with the third-party API I was using, so I made [Net Tools](/en/posts/claude-net-tools/). Later I wanted to see my token usage and remaining context at a glance, so I wrote a [status line](/en/posts/claude-statusline/).

[Heart Harbor](/en/posts/heart-harbor/) came from a different corner of my first year. It's a site about emotional companionship that I made for my freshman orientation course.

## After the rain

There's a line in that first essay about “the echo of bare feet stepping into rainwater beneath a garden pavilion.”

It brings me back to the scene in [*The Garden of Words*](/en/favorites/works/garden/) where Yukino runs down the stairs without even stopping to put on her shoes. Their meetings in the garden always depended on rain. This time she doesn’t wait.

My other Shinkai favorites are *Your Name*, *Weathering with You* and *5 Centimeters per Second*. A little further down the shelf you'll find *Into the Forest of Fireflies’ Light*, *SPY × FAMILY* and *Sword Art Online*. The face in my profile picture is Muichiro Tokito, the Mist Hashira from *Demon Slayer*.

In my headphones you'll often find [milet](/en/favorites/music/milet/), [Aimer](/en/favorites/music/aimer/), Stefanie Sun, David Tao, Hikaru Utada, Jay Chou and Fish Leong.

As for Nailoong, I suspect you've already met.

[Browse my films and music →](/en/favorites/)
