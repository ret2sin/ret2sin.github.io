---
title: "Binary Gauntlet 0"
date: 2026-12-10
platform: "picoCTF"
category: "pwn"
difficulty: "Medium"
points: 40
arch: "x86-64"
format: "ELF"
time: "30 min"
minutes: 30
tags: ["buffer overflow", "fopen", "cyclic"]
class: ["Buffer overflow"]
---
`file gauntlet`
![screenshot](/img/crackmes/binary-gauntlet-0/f08ee6dfd22c8553de1c73cdd16ab7b0.png)

`checksec gauntlet`
![screenshot](/img/crackmes/binary-gauntlet-0/a98d1b7f54dd7f81d8d0ce72d46bc76d.png)

Could not get the program to run on my local machine due to complications with the creation of the flag file

so, if we launch the program on nc, we get this:

![screenshot](/img/crackmes/binary-gauntlet-0/ce0cc8b2e4d1a37fe6716c177c7e585d.png)

and that's it, in ghidra I found that the printf is not safe so there was a format string vulnerability but I was not necessarily interested in that because of the overflow that was also present

So when we open the program there are 2 inputs expected from us, the first one and the second one, the first one can take up to 1000 bytes, (its also the one that had the format string vulnerability), but once again, I was not interested, so i just skipped over it by pressing enter, now the next one is a bit more interesting

![screenshot](/img/crackmes/binary-gauntlet-0/9dc182e777f02502aa133ab33de51ef2.png)

this is the decompiled app, as we can see down below, strcpy copies our input into local_88, but local_88 only has 108 bytes of buffer. 

So what i did was `cyclic 108 + p64(0x401321)`

the packed address is the address of the fopen('flag')

and here is what I got:

![screenshot](/img/crackmes/binary-gauntlet-0/cfdac494643ca34f7c64f60b2e701b0e.png)

the crossed out line is the flag, in the beginning the challenge did say that the flag lacked for the format of academy{}
