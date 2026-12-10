---
title: "Input Injection 1"
date: 2026-12-09
platform: "picoCTF"
category: "pwn"
difficulty: "Medium"
points: 30
arch: "x86-64"
format: "ELF"
time: "30 min"
minutes: 30
tags: ["command injection", "overflow", "argv"]
class: ["Buffer overflow"]
---

**Goal:** an overflow that doesn't jump anywhere — past a short prefix, whatever you type gets handed to a shell and executed.

## Recon

![file](/img/crackmes/input-injection-1/file.png)

![checksec](/img/crackmes/input-injection-1/checksec.png)

What the program does:

![run](/img/crackmes/input-injection-1/run.png)

## The bug

I first assumed ret2win, then shellcode, but messing with the input directly gave a stranger result — `cyclic 200` made it try to run `sh`, so it's executing part of my input as a command:

![cyclic input triggers sh](/img/crackmes/input-injection-1/cyclic.png)

Tracing the crash, only the first **10 bytes** are the prefix; everything after that is taken as the command to run. `cat /flag` did nothing (wrong path), so I padded 10 bytes and appended the real command:

```
aaaabaaacacat flag.txt   # 10 bytes of filler, then the command that gets executed
```

![flag](/img/crackmes/input-injection-1/flag.png)
