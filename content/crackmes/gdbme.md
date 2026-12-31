---
title: "gdbme"
date: 2026-12-14
platform: "picoCTF"
category: "rev"
difficulty: "Medium"
points: 50
arch: "x86-64"
format: "ELF"
time: "30 min"
minutes: 30
tags: ["gdb", "jump", "sleep skip"]
class: ["Strings & patching"]
---
`file gdbme`
![screenshot](/img/crackmes/gdbme/8ec2db3248e9a3bbc93a78e547b7bdbf.png)

`checksec gdbme`
![screenshot](/img/crackmes/gdbme/aaf3c2f61db13a7ab34e84c78adbe615.png)

the program outputs nothing when launch it:
![screenshot](/img/crackmes/gdbme/a7eb592b5b2d92485c0d0a54a9510457.png)

so according to the name, I launched it with pwndbg

so if we just do `b main` and run the program, we will run into a `sleep` function that will sleep for 100,000 seconds, we surely dont want to wait for that

![screenshot](/img/crackmes/gdbme/521c6fa99682183797baf510e15891a0.png)


so once we hit the sleep function which is located at main+99, I will use `jump *main+104`, which is the immediate instruction after sleep

![screenshot](/img/crackmes/gdbme/6e60daff03d057e5167180b4c3c4d6f3.png)


and turns out jumping past the sleep function was all we needed to do, and we got the flag:

![screenshot](/img/crackmes/gdbme/56c5d485152f955c1210bafc3ad833a5.png)
