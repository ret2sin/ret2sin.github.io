---
title: "Stonk Market"
date: 2026-12-26
platform: "picoCTF"
category: "pwn"
difficulty: "Hard"
points: null
arch: "x86-64"
format: "ELF"
time: "1.5 hr"
minutes: 90
status: "wip"
tags: ["format string", "system"]
class: ["Format string"]
---
`file vuln`
![screenshot](/img/crackmes/stonk-market/ef104cd0bcbe48b4ded977258f91f389.png)

`checksec vuln`
![screenshot](/img/crackmes/stonk-market/1dc88e608c23b26b2adc2cc66ebc7490.png)

here is what we see if we launch the program:
![screenshot](/img/crackmes/stonk-market/1a2cd35be103f770f3fe242c397c728b.png)

and here is how we can abuse it:
![screenshot](/img/crackmes/stonk-market/40d1c3271ea016e17f4fa899ed7d529e.png)

it is a format string vulnerability

Now, via inspection through `strings` and `readelf` I was not able to find a `/bin/sh` nor was I able to find any condition that triggers the read of `flag.txt` on ghidra, simply because the program never does that

Although, there is a `system` in the binary so I wonder if we have to execte some sort of chain reaction from the format string vuln that will result in us getting shell

So, we are able to write into the program in this type of way:
![screenshot](/img/crackmes/stonk-market/a973adf8aa50330d3553cfcaa39385e6.png)
