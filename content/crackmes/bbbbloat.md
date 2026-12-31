---
title: "Bbbbloat"
date: 2026-12-15
platform: "picoCTF"
category: "rev"
difficulty: "Medium"
points: 50
arch: "x86-64"
format: "ELF"
time: "12 min"
minutes: 12
tags: ["ghidra", "magic value", "cmp"]
class: ["Logic reversing"]
---
`file bbbbloat`
![screenshot](/img/crackmes/bbbbloat/ca97d574a0618c1bfbbba86060e5e0b9.png)

`diec bbbbloat`
![screenshot](/img/crackmes/bbbbloat/c8c61ea075c1c3a9bd8d09e59aac89b1.png)

if we run the program we get this
![screenshot](/img/crackmes/bbbbloat/ae39515a93f8ca438c39c034f031ee5b.png)

opening `bbbbloat` in ghidra we can see this:

![screenshot](/img/crackmes/bbbbloat/f6a7da0713c2f68a4b6f2f69ce1a4655.png)

the highlighted line checks if the input from us equals `0x86187`, which is 549255 in decimal, if we launch the program again and type it in, we will get the flag:

 
![screenshot](/img/crackmes/bbbbloat/1e63a22e41968ac506d2f55ddb5a153f.png)

(this reminds me of the unpack-upx challenge which was exactly this but we first had to unpack that binary, just a fun note)
