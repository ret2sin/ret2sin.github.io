---
title: "Echo Escape 1"
date: 2026-12-05
platform: "picoCTF"
category: "pwn"
difficulty: "Medium"
points: 20
arch: "x86-64"
format: "ELF"
time: "20 min"
minutes: 20
tags: ["ret2win", "stack overflow", "no ghidra"]
vuln: ["Stack overflow"]
technique: ["ret2win"]
---

**Goal:** ret2win again, but this time I wanted to do it without Ghidra.

## Recon

![file](/img/crackmes/echo-escape-1/file.png)

![checksec: no canary, so an overflow is in play](/img/crackmes/echo-escape-1/checksec.png)

In pwndbg, `info func` to list everything:

![info func shows win()](/img/crackmes/echo-escape-1/info-func.png)

That `win` is the giveaway. Running it:

![run](/img/crackmes/echo-escape-1/run.png)

Tried `0x401256` (the address of `win`) as the input itself first, just in case it was that easy. It wasn't, but worth a shot.

## Offset

`cyclic 300`, paste, crash. `kaaa` was at RSP:

![offset 40](/img/crackmes/echo-escape-1/offset.png)

Offset is **40 bytes**. Grabbed `win`'s address:

![win address](/img/crackmes/echo-escape-1/win-addr.png)

## Exploit

40 bytes of padding, then the address of `win()`:

![script](/img/crackmes/echo-escape-1/exploit.png)

Local first, then `remote()` for the flag:

![flag](/img/crackmes/echo-escape-1/flag.png)
