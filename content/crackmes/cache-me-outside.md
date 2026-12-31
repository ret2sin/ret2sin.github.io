---
title: "Cache Me Outside"
date: 2026-12-31
platform: "picoCTF"
category: "pwn"
difficulty: "Hard"
points: 80
arch: "x86-64"
format: "ELF"
time: "2 hr"
minutes: 120
status: "wip"
tags: ["heap", "libc", "pwninit", "tcache"]
class: ["Heap"]
---
`file heapedit`
![screenshot](/img/crackmes/cache-me-outside/f47154d33b22ad0f7ac5b8bb1ab01b49.png)

`checksec heapedit`
![screenshot](/img/crackmes/cache-me-outside/353e6e9dcf20f3d9a53205013a933f33.png)

To launch this one we need to patch it because it comes with a `libc.so.6`, so just run `pwninit --bin heapedit --libc libc.so.6`, and we get `heapedit_patched` alongside `ld-2.27.so`, and yet I still could not get the program to launch, so I did `ltrace ./heapedit` and found that the fact that I didn't have a `flag.txt` in the directory was causing the crash:
![screenshot](/img/crackmes/cache-me-outside/90e86414eb8d9008173331bb3d122c34.png)

so I created a `flag.txt` with a testing flag and finally got the program to launch, here is what it outputs:
![screenshot](/img/crackmes/cache-me-outside/a5990ea629796bd93bac593873007c74.png)

Now also, since the program requires a `flag.txt` file, that means we do not have to create a sequence where we have to spawn our own shell within the challenge

and here is it if we follow the input instructions:
![screenshot](/img/crackmes/cache-me-outside/98f4db93f42347bcf57c865034597e6d.png)

so we get two inputs before the program crashes, let's open `heapedit_patched` in ghidra:

![screenshot](/img/crackmes/cache-me-outside/24f5e919dd468ee7d656e7df20930953.png)

this is the sole `main()` function within the entire `heapedit_patched` binary
