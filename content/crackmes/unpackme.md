---
title: "unpackme"
date: 2026-12-15
platform: "picoCTF"
category: "rev"
difficulty: "Medium"
points: 50
arch: "x86-64"
format: "ELF"
time: "30 min"
minutes: 30
tags: ["upx", "unpack", "ghidra"]
class: ["Anti-debug & packing"]
---
`file unpackme-upx`
![screenshot](/img/crackmes/unpackme/7f72017b10cac72fc79221ee2128de61.png)

once we launch the program , we see this:
![screenshot](/img/crackmes/unpackme/7b294565fe1cd28a3fa0cc8be9572d7b.png)

running the binary in `Detect It Easy` I found out that it was packed with upx, it was kind of obvious from the name but nevertheless

![screenshot](/img/crackmes/unpackme/8cf95241ca4b505dc8ec75aad0c593e2.png)

after unpacking it via `upx -d unpackme-upx`, and running it via `Detect It Easy` again we can see this

![screenshot](/img/crackmes/unpackme/9b9372a09f81aedf84f66da53381d6cf.png)

if we previously would try to analyze the unpacked binary in ghidra, it would just be very packed and almost unreadable, but if we analyze it now, we can get a deep understanding of this program

And now, if we take a look at the `main` function, we can immediately spot this:

![screenshot](/img/crackmes/unpackme/db692d0e14b5554645362a0040bdac8e.png)

if `local_44` (which is our input) equals to `0xb83cb` which is 754635 in decimal, then it will un-encrypt the flag and free it's memory

![screenshot](/img/crackmes/unpackme/8c37762332ea4a04f9721b408b065302.png)
