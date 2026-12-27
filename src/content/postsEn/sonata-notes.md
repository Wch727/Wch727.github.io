---
title: "sonata-reproduction"
published: 2026-08-09T16:02:35+08:00
description: "An attempt to reproduce Sonata on Qwen3-8B, using hidden states to estimate when to enable thinking mode."
category: "Paper Reproduction"
tags: ["LLMs"]
lang: en
---

I tried to reproduce Sonata on Qwen3-8B, starting from a practical question: can a model tell, before it begins answering, which problems deserve the extra cost of extended reasoning?

## Does every question take 32 attempts?

Suppose 24 of 32 direct answers are correct. That gives the question a calibration target of 0.75. A model that repeats the same wrong answer every time gets zero, despite agreeing with itself perfectly.

At inference the adapter estimates this score before generating an answer. An overestimate can cut reasoning short on a hard problem. An underestimate spends extra tokens on an easy one.

## How I built the target

The reproduction protocol samples 32 direct answers per calibration problem. It checks the answers and uses the fraction that are correct as a target for a small adapter.

$$
s(x)=\frac{1}{32}\sum_{i=1}^{32}\mathbf{1}\{\hat y_i = y\}.
$$

A two-layer MLP takes a hidden state and predicts the score. At inference, the adapter makes one prediction without repeating the 32 samples. In this setup, a predicted score above 0.3 routes to direct answering; lower scores route to thinking mode. The cutoff is a setting of the reproduction.

## From calibration to evaluation

The code records calibration samples and hidden states, supports resuming interrupted collection, trains the adapter, and compares the generation modes. The evaluation tracks both thinking tokens and total generated tokens.

The implementation records its assumptions about normalization, data splits, and checkpoint choice. I have yet to record a complete final comparison. The local LiveCodeBench runner was used for diagnosis, and the source repository is currently private.
