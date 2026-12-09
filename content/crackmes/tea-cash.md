---
title: "tea-cash"
date: 2026-12-05
platform: "picoCTF"
category: "pwn"
difficulty: "Medium"
points: 30
arch: "x86-64"
format: "ELF"
time: "20 min"
minutes: 20
tags: ["heap", "tcache", "glibc"]
technique: ["Heap internals"]
---

**Goal:** a heap challenge (called "heapedit"). You get the start address and have to point at the right chunk. One of my first heap rooms.

## Recon

![file](/img/crackmes/tea-cash/file.png)

![checksec](/img/crackmes/tea-cash/checksec.png)

## Static analysis

With my variable names: the input length has to be under `0x80`, then the loop runs and allocates `0x80` for a new chunk each time (malloc):

![main renamed](/img/crackmes/tea-cash/main.png)

Running it, you're given a start address:

![tcache head given to you](/img/crackmes/tea-cash/run.png)

## The chunk size

First guess: add `0x80` (the allocation size) to the given address. Wrong:

![+0x80 is wrong](/img/crackmes/tea-cash/wrong-offset.png)

After reading up on how tcache works ("thread-local caching", a per-thread allocator added in glibc 2.26), the header on a chunk is always `0x10`. So each chunk is really `0x80 + 0x10 = 0x90` apart.

Add `+0x90` for each of the 6 loop iterations and you land on the flag:

![flag](/img/crackmes/tea-cash/flag.png)
