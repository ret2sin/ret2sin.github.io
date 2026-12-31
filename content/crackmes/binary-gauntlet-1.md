---
title: "Binary Gauntlet 1"
date: 2026-12-12
platform: "picoCTF"
category: "pwn"
difficulty: "Medium"
points: 50
arch: "x86-64"
format: "ELF"
time: "30 min"
minutes: 30
status: "wip"
tags: ["shellcode", "format string", "strcpy"]
class: ["Format string"]
---
`file gauntlet`
![screenshot](/img/crackmes/binary-gauntlet-1/a97c1a259e45cc92fbaa8275f674c1e2.png)

`checksec gauntlet`
![screenshot](/img/crackmes/binary-gauntlet-1/41c7166a169e3c6d09c43359f9f5a905.png)

the program prints out a singular address when we launch it and then echoes the rest of our input, the address given everytime is different

![screenshot](/img/crackmes/binary-gauntlet-1/7df47d74d0970e1ec3037d316a9680d8.png)

there is no other function except main, I'm not too sure about shellcoding here because NX is enabled on newer kernels but I have not faced a challenge with such issue yet

After doing some research found out that that NX line is just checksec noise, I am 99% certain that this challenge is now just shellcode

after some time and messing around with the program while reading the code, I found out that the program takes 2 inputs, first is a format string vulnerability, and the second one uses strcpy to copy the 104 bytes (given) of information we give to it, onto the stack
![screenshot](/img/crackmes/binary-gauntlet-1/eee50aea7514245d1925054ac79c263b.png)
