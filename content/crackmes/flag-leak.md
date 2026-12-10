---
title: "flag leak"
date: 2026-12-07
platform: "picoCTF"
category: "pwn"
difficulty: "Medium"
points: 50
arch: "x86"
format: "ELF"
time: "30 min"
minutes: 30
status: "wip"
tags: ["format string", "leak"]
class: ["Format string"]
---

**Goal:** a format-string bug where the flag is already sitting on the stack — leak it directly with `%x` reads. (In progress.)

## Recon

![file](/img/crackmes/flag-leak/file.png)

![checksec](/img/crackmes/flag-leak/checksec.png)

## Static analysis

`main` calls `vuln()`:

![vuln in Ghidra](/img/crackmes/flag-leak/vuln.png)

It's a format-string vulnerability — `printf(user_input)` instead of `printf("%s", user_input)`.

For reference, the function addresses:

```
0x080492f7   # main()
0x080491f6   # readflag()
```

Running it and starting to walk the stack with `%llx`:

![run](/img/crackmes/flag-leak/run.png)

```
%llx,%llx,%llx,%llx,%llx,%llx,%llx,%llx   # dump stack slots to find where the flag sits
```
