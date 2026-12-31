---
title: "format-string-1"
date: 2026-12-10
platform: "picoCTF"
category: "pwn"
difficulty: "Medium"
points: 30
arch: "x86-64"
format: "ELF"
time: "30 min"
minutes: 30
tags: ["format string", "stack leak"]
class: ["Format string"]
---
`file format-string-1`
![screenshot](/img/crackmes/format-string-1/51951833609890add18c11541ab14763.png)

`checksec format-string-1`
![screenshot](/img/crackmes/format-string-1/3ba47a5f4704608d388556764bba258f.png)


as derived from the name, it is a format string vulnerability:
![screenshot](/img/crackmes/format-string-1/3e33110a182e644a58f96e1dc974a674.png)

found where our input goes, slot 30
![screenshot](/img/crackmes/format-string-1/c9b270508c3a49fa1a6b29eaf189b6b7.png)

so when opening the file, since im doing it locally, it required all 3 flags as listed here in ghidra:
![screenshot](/img/crackmes/format-string-1/3cbe8ad7119c294489321d60637b4dfd.png)

so I'm pretty sure it preloads all files, so from the dump we got i will try to decode the hex values that we got because the flag is most likely on the stack itself

![screenshot](/img/crackmes/format-string-1/dad2f128c3ae9d7bc8ab4268c465d79c.png)

in there was the flag, also had to reverse it since in the recipe itself i had the `reverse` added

`academy{4n1m41_57y13_4x4_f14g_f7ab####}`
