---
title: "perplexed"
date: 2026-12-05
platform: "picoCTF"
category: "rev"
difficulty: "Medium"
arch: "x86-64"
format: "ELF"
time: "1 h"
minutes: 60
tags: ["bitwise", "brute force"]
class: ["Logic reversing"]
---

**Goal:** recover the password the binary accepts by rebuilding its bit-by-bit check.

## Recon

![file](/img/crackmes/perplexed/file.png)

![checksec: No PIE](/img/crackmes/perplexed/checksec.png)

It asks for a password:

![run](/img/crackmes/perplexed/run.png)

## Static analysis

The `check()` function. The input has to be `0x1b` (27) characters, and it tests the password bit by bit against a table of signed byte constants (`local_58`):

![check()](/img/crackmes/perplexed/check.png)

## Brute force

The length is fixed at `0x1b` and the check stores the successful comparisons, so each bit can be brute-forced against the constant table one at a time:

![brute-force script](/img/crackmes/perplexed/bruteforce.png)

The script runs off the bytes hardcoded in Ghidra and prints binary, which decodes to the flag:

```
academy{0n3_bi7_4t_#_####}
```
