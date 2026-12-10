---
title: "Echo Valley"
date: 2026-12-08
platform: "picoCTF"
category: "pwn"
difficulty: "Medium"
points: 50
arch: "x86-64"
format: "ELF"
time: "30 min"
minutes: 30
tags: ["format string", "PIE", "arbitrary write"]
class: ["Format string", "Leaks & ASLR"]
---

**Goal:** a format-string bug on a PIE binary. Leak the PIE base and a stack address through the format string, then use the same bug to write `print_flag`'s address over the saved return.

## Recon

![file](/img/crackmes/echo-valley/file.png)

![checksec](/img/crackmes/echo-valley/checksec.png)

## Find the parameter offset

Ghidra shows a format-string bug, so I sent `AAAAAAAA.%p.%p...`:

```
You heard in the distance: AAAAAAAA.0x7ffc109e7490.(nil).(nil).0x5c261b7586d7.0x410.0x4141414141414141...
```

The `0x4141414141414141` lands at **slot 6**, so that's where my input is read.

`print_flag` sits at offset `0x1269`:

```bash
objdump -d ./valley | grep -i print_flag   # 0000000000001269 <print_flag>
```

## Recover the PIE base

PIE + ASLR means I can't hardcode the jump. In pwndbg, break on `echo_valley` (where it returns to), `info frame`:

![info frame](/img/crackmes/echo-valley/info-frame.png)

Saved RIP is `0x555...413`. `info symbol` on it:

![info symbol](/img/crackmes/echo-valley/info-symbol.png)

That's the base-recovery anchor at `main+18`. `piebase`:

![piebase](/img/crackmes/echo-valley/piebase.png)

```
p/x 0x555555555413 - 0x555555554000 = 0x1413   # offset from saved return to base
```

## Locate the write targets

I need to leak two things: the saved RIP (for the base) and a stack pointer (where to write).

```
buf is at rbp-0x70, buf = slot 6              # established
stack slots are 8 bytes apart
saved rbp lives at rbp+0x00 -> 0x70 above buf = 14 slots up = slot 20
saved rip lives at rbp+0x08 -> 0x78 above buf = 15 slots up = slot 21
```

So slot 20 = saved rbp (a stack address) and slot 21 = saved rip (`main+18`, a code address):

![slots](/img/crackmes/echo-valley/slots.png)

## Exploit

Putting it together in pwntools:

![solve script](/img/crackmes/echo-valley/solve.png)
