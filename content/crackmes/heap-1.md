---
title: "heap 1"
date: 2026-12-10
platform: "picoCTF"
category: "pwn"
difficulty: "Medium"
points: 50
arch: "x86-64"
format: "ELF"
time: "5 min"
minutes: 5
tags: ["heap", "overflow", "strcmp"]
class: ["Buffer overflow", "Heap"]
---

**Goal:** another heap "overflow" that's really a buffer overflow on the heap — overrun your own chunk into an adjacent variable the win check reads.

## Recon

![file](/img/crackmes/heap-1/file.png)

![checksec](/img/crackmes/heap-1/checksec.png)

The menu:

![run](/img/crackmes/heap-1/run.png)

Writing to the buffer immediately overruns into the next value:

![overwrite works](/img/crackmes/heap-1/overwrite.png)

## Static analysis

In Ghidra, `main` calls `check_win()` when you pick print-flag, and `check_win()` just checks that `safe_var == "pico"`. On startup `safe_var` is `"bico"`:

![check_win in Ghidra](/img/crackmes/heap-1/check-win.png)

## Exploit

By hand, it takes **32 bytes** to reach `safe_var`, so the input fills the buffer and overwrites `safe_var` with `pico`:

```
aaaabaaacaaadaaaeaaafaaagaaahaaapico   # 32 bytes of filler, then "pico" lands on safe_var
```

![safe_var overwritten locally](/img/crackmes/heap-1/local.png)

Same input on the remote service:

![flag](/img/crackmes/heap-1/flag.png)
