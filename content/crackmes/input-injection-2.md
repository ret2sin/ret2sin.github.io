---
title: "Input Injection 2"
date: 2026-12-09
platform: "picoCTF"
category: "pwn"
difficulty: "Medium"
points: 40
arch: "x86-64"
format: "ELF"
time: "30 min"
minutes: 30
tags: ["command injection", "overflow", "shell"]
class: ["Buffer overflow"]
---

**Goal:** same idea as the first — overflow a fixed prefix, then the rest of the input is run as a command. This time the padding is longer and `cat flag.txt` won't cut it.

## Recon

![file](/img/crackmes/input-injection-2/file.png)

![checksec](/img/crackmes/input-injection-2/checksec.png)

![run](/img/crackmes/input-injection-2/run.png)

## Finding the prefix

Running it a few times, the username/shell addresses change each run (ASLR) but stay a fixed distance apart:

![addresses across two runs](/img/crackmes/input-injection-2/addresses.png)

Measuring that distance, the offset is always `0x30` = **48 bytes**. So 48 bytes of filler, then the command. Listing the directory first to see what's there:

```
aaaabaaacaaadaaaeaaafaaagaaahaaaiaaajaaakaaalaaals   # 48 bytes of filler, then `ls`
```

![directory listing](/img/crackmes/input-injection-2/listing.png)

`cat flag.txt` on the end returned nothing, so instead of running a single command I just launched a full shell:

```
aaaabaaacaaadaaaeaaafaaagaaahaaaiaaajaaakaaalaaa/bin/bash   # filler, then spawn a shell
```

![shell and flag](/img/crackmes/input-injection-2/shell.png)
