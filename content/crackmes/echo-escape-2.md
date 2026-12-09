---
title: "Echo Escape 2"
date: 2026-12-05
platform: "picoCTF"
category: "pwn"
difficulty: "Medium"
points: 20
arch: "x86"
format: "ELF"
time: "1 h"
minutes: 60
tags: ["ret2win", "stack overflow", "fgets", "sendline"]
vuln: ["Stack overflow"]
technique: ["ret2win"]
---

**Goal:** another ret2win. This one cost me an hour over one detail.

## Recon

![file: 32-bit](/img/crackmes/echo-escape-2/file.png)

![checksec: no canary](/img/crackmes/echo-escape-2/checksec.png)

`info func`:

![info func](/img/crackmes/echo-escape-2/info-func.png)

![win()](/img/crackmes/echo-escape-2/win.png)

## Offset

`cyclic` test, offset is **44 bytes**:

![offset 44](/img/crackmes/echo-escape-2/offset.png)

## The hour-long bug

44 bytes of padding, then `win`'s address. But no matter how I launched it, nothing happened:

![the broken script using p.send](/img/crackmes/echo-escape-2/exploit-send.png)

Turns out `fgets` won't return until it sees a newline, and `p.send()` doesn't add one. So the program was just sitting there waiting for the rest of the line.

Fix: `p.sendline()` instead of `p.send()`:

![the fix](/img/crackmes/echo-escape-2/exploit-sendline.png)

![flag](/img/crackmes/echo-escape-2/flag.png)
