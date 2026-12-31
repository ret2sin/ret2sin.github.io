---
title: "FactCheck"
date: 2026-12-16
platform: "picoCTF"
category: "rev"
difficulty: "Medium"
points: 50
arch: "x86-64"
format: "ELF"
time: "30 min"
minutes: 30
tags: ["ghidra", "string building", "gdb"]
class: ["Strings & patching", "Logic reversing"]
---
`file bin`
![screenshot](/img/crackmes/factcheck/dbeebae79480a26167d89b62382088b4.png)

`checksec bin`
![screenshot](/img/crackmes/factcheck/b7f3bdb2aabb894d99b9d4730d4a828a.png)

Nothing happens if we try to launch the program in the terminal, so let's just throw it straight into ghidra:

![screenshot](/img/crackmes/factcheck/0d6ad365563abbba69ec6c2d44e65feb.png)

as we can see here, it manually assigns the values to the flag after the hardcoded value of `acadeny{wELF_d0N3_mate_`, so if we just reconstruct the flag from here we will get the flag of:

`acadeny{wELF_d0N3_mate_

Also, the way I reconstructed the flag is I traced the way it was assembled on the bottom of the main() function:
![screenshot](/img/crackmes/factcheck/b784afd93a0e6a64974bbd61eee61c28.png)

`academy{wELF_d0N3_mate_14ab####}`

but then once again, I'm not a fan of reconstructing strings by hand, so I launched this program in pwndbg and after manually inspecting where the flags were stored and how they were built, at `b *main+1541`, in the `RAX`, the program holds the complete and built flag:

![screenshot](/img/crackmes/factcheck/f6d0ba17451dad88a293041727049dae.png)
