---
title: "PIE time"
date: 2026-12-04
platform: "picoCTF"
category: "pwn"
difficulty: "Easy"
points: 10
arch: "x86-64"
format: "ELF"
time: "20 min"
minutes: 20
tags: ["PIE", "aslr", "address leak"]
technique: ["PIE bypass"]
---

**Goal:** from the title, a PIE (position-independent executable) problem. It hands you the address of `main` and lets you jump anywhere, so compute the address of `win()`.

## Recon

![file: 64-bit PIE](/img/crackmes/pie-time/file.png)

![checksec: PIE enabled, full RELRO, canary](/img/crackmes/pie-time/checksec.png)

No overflow here. It just prints `main`'s address and asks for an address to jump to:

![run](/img/crackmes/pie-time/run.png)

## Static analysis

`main`, with my variable names:

![main](/img/crackmes/pie-time/main.png)

And `win()`:

![win](/img/crackmes/pie-time/win.png)

## The idea

PIE puts the whole binary at a random base each run, but the *offset* of every function from that base is fixed. So:

```
base         = leaked main address - offset of main   # offset of main from the ghidra base
win address  = base + offset of win                   # apply win's fixed offset
```

In pwndbg, `b main`, run, then `piebase`:

![piebase](/img/crackmes/pie-time/piebase.png)

Worked it out locally:

1. `0x55555555534c - 0x555555554000 = 0x134c`   # offset of main
2. `0x5555555552aa - 0x555555554000 = 0x12aa`   # offset of win
3. `base + 0x12aa` = win address

![solved locally](/img/crackmes/pie-time/local-win.png)

## Over netcat

Simpler: the two functions are always a fixed distance apart, so `win = main - (offset of main - offset of win)`:

![the difference between them](/img/crackmes/pie-time/offset-diff.png)

Grab the leaked `main` from the remote service:

![remote main leak](/img/crackmes/pie-time/remote-main.png)

Subtract the difference, jump there, flag:

![flag](/img/crackmes/pie-time/remote-win.png)
