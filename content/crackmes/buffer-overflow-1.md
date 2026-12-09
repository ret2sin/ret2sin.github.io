---
title: "Buffer overflow 1"
date: 2026-12-04
platform: "picoCTF"
category: "pwn"
difficulty: "Easy"
points: 10
arch: "x86"
format: "ELF"
time: "6 min"
minutes: 6
tags: ["ret2win", "stack overflow"]
vuln: ["Stack overflow"]
technique: ["ret2win"]
---

**Goal:** the most classic ret2win there is. Overflow the buffer and return into `win()`.

## Recon

![file: 32-bit ELF, not stripped](/img/crackmes/buffer-overflow-1/file.png)

## Static analysis

`main` just calls `vuln()`:

![main](/img/crackmes/buffer-overflow-1/main.png)

`vuln()` reads with `gets()`, which has no bounds check, then prints where it's about to return to:

![vuln](/img/crackmes/buffer-overflow-1/vuln.png)

And there's a `win()` that's never called:

![win reads flag.txt](/img/crackmes/buffer-overflow-1/win.png)

## Offset

In pwndbg, `cyclic 300`, paste it, crash with `SIGSEGV`. `laaa` was in the instruction pointer:

![offset 44](/img/crackmes/buffer-overflow-1/offset.png)

So the offset to the return address is **44 bytes**.

## Exploit

The plan: 44 bytes of padding, then overwrite the return address with the address of `win()`.

![the pwntools script](/img/crackmes/buffer-overflow-1/exploit.png)

Ran it locally first (worked, but no `flag.txt` on my machine), then pointed it at the remote service and got the flag:

![flag](/img/crackmes/buffer-overflow-1/flag.png)
