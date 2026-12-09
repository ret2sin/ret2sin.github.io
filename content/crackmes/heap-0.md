---
title: "Heap 0"
date: 2026-12-05
platform: "picoCTF"
category: "pwn"
difficulty: "Easy"
points: 50
arch: "x86-64"
format: "ELF"
time: "1 h"
minutes: 60
tags: ["heap", "overflow", "scanf"]
class: ["Buffer overflow", "Heap"]
---

**Goal:** a heap "overflow" that's really just a buffer overflow living on the heap instead of the stack. No free lists, no chunk metadata, no tcache.

## Recon

![file](/img/crackmes/heap-0/file.png)

![checksec](/img/crackmes/heap-0/checksec.png)

The menu:

![menu](/img/crackmes/heap-0/menu.png)

## Static analysis

`check_win()` compares `safe_var` against `"bico"` with `strcmp`, and `strcmp` returns 0 when equal, so I just need `safe_var` to be *anything else*:

![check_win](/img/crackmes/heap-0/check-win.png)

`write_buffer()` uses `scanf("%s", ...)` with no bounds, so it's the overflow primitive:

![write_buffer](/img/crackmes/heap-0/write-buffer.png)

![the strcmp check](/img/crackmes/heap-0/strcmp.png)

## The overflow

The program prints both addresses, so the distance is free:

```
safe_var   0x5ae1209a86d0
input_data 0x5ae1209a86b0
---------------------------
difference 0x20            # 32 in decimal
```

The first 32 bytes land in my own block and the gap. Byte 33 is the first one that touches `safe_var`. So I write 33+ bytes to overwrite it with junk:

![win](/img/crackmes/heap-0/win.png)
