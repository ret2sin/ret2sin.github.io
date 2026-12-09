---
title: "easy_reverse"
author_handle: "cbm-hackers"
date: 2026-11-06
platform: "crackmes.one"
difficulty: "Easy"
category: "rev"
minutes: 20
points: 5
arch: "x86-64"
format: "ELF"
time: "20 min"
technique: ["Debugger patching"]
---

**Goal:** get the binary to print its flag.

## Triage

Downloaded it, `chmod +x`, ran it: it wants a password.

In Ghidra there's a secret flag path, but no hard-coded password to pull out, so this one has to be solved at runtime.

## Dynamic analysis

Loaded it in gdb and ran `disass main`. There are two `cmp` instructions that decide whether you pass:

![main, with the two checks at +40 and +64](/img/crackmes/easy-reverse/main-disasm.png)

- `main+40`: `cmp $0xa, %rax`, compares the result of `strlen` against 10
- `main+64`: `cmp $0x40, %al`, compares one character of the input against `0x40`

## Solution

Break on both checks, then overwrite the register each time so the comparison passes:

```bash
break *main+40      # first check (length == 10)
break *main+64      # second check (char == 0x40)
run 1               # any password works
set $rax=10         # at bp 1: make the length check pass
continue
set $rax=0x40       # at bp 2: make the char check pass
continue            # flag prints
```

**Flag:** `flag{1}`
