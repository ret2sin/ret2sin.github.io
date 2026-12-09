---
title: "perplexed"
date: 2026-12-05
platform: "picoCTF"
category: "rev"
difficulty: "Medium"
status: "wip"
arch: "x86-64"
format: "ELF"
time: "20 min"
minutes: 20
tags: ["bitwise", "constraint solving"]
technique: ["Constraint solving"]
---

**Goal:** find the password the binary accepts.

**Status:** in progress. I've mapped the check but haven't recovered the password yet.

## Recon

![file](/img/crackmes/perplexed/file.png)

![checksec: No PIE](/img/crackmes/perplexed/checksec.png)

It asks for a password:

![run](/img/crackmes/perplexed/run.png)

## Static analysis

The `check()` function. The input has to be `0x1b` (27) characters, and it tests the password bit by bit against a table of signed byte constants (`local_58`):

![check()](/img/crackmes/perplexed/check.png)

## Where I'm at

The loop walks 8 bits of each byte and compares against the constant table. Next step is to turn those constants back into the password byte by byte (either solve it by hand or feed the constraints to z3).
