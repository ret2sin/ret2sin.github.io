---
title: "x-sixty-what"
date: 2026-12-10
platform: "picoCTF"
category: "pwn"
difficulty: "Medium"
points: 30
arch: "x86-64"
format: "ELF"
time: "30 min"
minutes: 30
tags: ["ret2win", "stack overflow"]
class: ["Buffer overflow"]
---

**Goal:** the most basic ret2win — overflow the buffer and overwrite the saved return address with the address of the win function.

## Recon

![file](/img/crackmes/x-sixty-what/file.png)

![checksec](/img/crackmes/x-sixty-what/checksec.png)

The program just asks for input:

![run](/img/crackmes/x-sixty-what/run.png)

## Finding the offset

In pwndbg, `cyclic 300`, let it crash, then `cyclic -l <value in RIP>` on whatever landed in the crashed return address. Offset is **72**.

## Exploit

![pwntools script](/img/crackmes/x-sixty-what/solve.png)

Tested locally, then pointed it at the remote service over netcat:

![flag](/img/crackmes/x-sixty-what/flag.png)
