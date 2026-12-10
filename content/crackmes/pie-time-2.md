---
title: "PIE time 2"
date: 2026-12-07
platform: "picoCTF"
category: "pwn"
difficulty: "Medium"
points: 30
arch: "x86-64"
format: "ELF"
time: "1 h"
minutes: 60
tags: ["format string", "PIE", "address leak"]
class: ["Format string", "Leaks & ASLR"]
---

**Goal:** a PIE binary with a format-string bug. Leak a known code address through the format string, then patch its low bytes to land on `win()`.

## Recon

![file](/img/crackmes/pie-time-2/file.png)

![checksec](/img/crackmes/pie-time-2/checksec.png)

![run](/img/crackmes/pie-time-2/run.png)

## Static analysis

In Ghidra, `main` calls `call_functions()`, with my variable names:

![call_functions](/img/crackmes/pie-time-2/callfunc.png)

The bug is this line:

![the vulnerable printf](/img/crackmes/pie-time-2/fmt-line.png)

It's `printf(nameInput)` instead of `printf("%s", nameInput)` — a classic format-string vulnerability. Printing the input as a format string leaks saved return addresses off the stack.

## The idea

1. Leak the address of `main` from the stack.
2. `win` and `main` share the same PIE base, so only the low bytes differ — keep the leaked high bytes and swap in `win`'s low bytes.

In Ghidra, `win` ends in `0x1376` and `main` ends in `0x1418`:

![win and main offsets](/img/crackmes/pie-time-2/win-main.png)

## Leak

Feed it a row of `%p` to dump stack slots:

![leak output](/img/crackmes/pie-time-2/leak.png)

Match one of them against a `main`-relative address:

![matched address](/img/crackmes/pie-time-2/matched.png)

Work out the offset between that leaked address and `win()`:

![offset](/img/crackmes/pie-time-2/offset.png)

The matched `main` address is the third-from-last value in the `%p` dump, so over netcat I just read the third-to-last output:

![nc leak](/img/crackmes/pie-time-2/nc-leak.png)

Subtract the offset to get `win`, jump there, flag:

![flag](/img/crackmes/pie-time-2/flag.png)
