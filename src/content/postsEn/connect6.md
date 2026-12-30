---
title: "connect6"
published: 2026-10-22T20:53:38+08:00
description: "A Connect6 engine built for a competition, with self-play training and MCTS. It won first prize in its track."
category: "Game AI"
tags: ["Reinforcement Learning"]
lang: en
---

I worked on this Connect6 engine for the first Beijing “AI+” Innovation Competition for university students in December 2025. Our team finished third in the Connect6 track, within the First Prize award tier. I later organized the code for training, evaluation, web play, and replaying games.

## Why did White play I9?

In the game with A as Black and B as White, pause after 13 stones. The policy gives L12 the highest probability, about 36.8%. Advance one stone and White plays I9.

Move the search slider to simulation 16. I9 and L12 have five visits each. No tactical rule intervened here. The replay generator takes the first maximum in board order, which breaks the tie in favor of I9. A different tie-break could have sent the game down another path.

## One MCTS simulation, move by move

[Jump to the position after stone 13](?game=1&ply=13#lab). Set the search slider to 15. At the root, L12 leads I9 by five visits to four. Advance to 16 and hover over J7 on the red branch. The numbers on the board show a possible continuation, not the next three moves of the game.

### Selection

Starting at the root, follow the highest scoring action at each expanded node. For these single-threaded searches the score is

**Q + c × P × √N(parent) / (1 + N(child))**

P is the prior and Q the average backed-up value for the player who chose the move. Unvisited moves start with Q = 0. Holding the parent count fixed, visiting a move reduces its exploration bonus. The table shows scores after backup. To inspect the decision for simulation 16, start at 15.

### Expansion and evaluation

This path goes through I9 and L12 to J7. At a new nonterminal leaf the network provides priors over legal moves and a value for the side to move. The search stores the priors and uses that value instead of playing to the end. A finished position uses the result of the game.

### Backup

Read the path backwards. Black played J7, so its recorded contribution is +0.104. White played L12, so that contribution is −0.104. White also played I9, so the sign stays negative. Each visited node adds one to N and its contribution to W, then Q = W/N. The diagram shows visited paths only.

I9 gains a fifth visit even though this simulation contributed a negative value. A visit counts an investigation, not a win. The tie now explains the move on the board.

## From board rules to a learned policy

Connect6 uses a 19×19 board. Black places one stone to open the game; thereafter each side places two stones per turn. Six or more in a row wins. Every turn asks two questions at once: where should the stones go together, and what will that leave the opponent free to do?

An AlphaZero-style policy and value network estimates moves and positions. Monte Carlo tree search compares candidates, and self-play produces training data. The repository also has entry points for generating data, supervised pretraining, and shorter experiments.

## Training and evaluation

Training supports replay, checkpointing, and resuming on CPU or CUDA. A small run with fewer games and simulations is a good way to check the pipeline first.

In evaluation, two sets of weights can play with alternating colors. The results include individual game records, wins, draws, losses, and score rates. Rule-based assistance can be enabled or disabled for both sides. Record the search budget and who goes first when comparing runs.

## Play and replay

The project web UI runs a heuristic opponent without weights or loads a model trained by the project. A separate KataGomo interface uses an external engine for move suggestions and SGF or JSON game review. Its engine and weights are downloaded separately.

[Code and setup](https://github.com/Wch727/connect6) · [Competition report](https://ai.ruc.edu.cn/xwgg/xyxw/20260313001.html)
