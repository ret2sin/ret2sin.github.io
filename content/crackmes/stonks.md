---
title: "Stonks"
date: 2026-12-11
platform: "picoCTF"
category: "pwn"
difficulty: "Medium"
points: 40
arch: "x86-64"
format: "ELF"
time: "30 min"
minutes: 30
tags: ["format string", "stack leak"]
class: ["Format string"]
---
could not run file or checksec due to the only file being given was the .c source code file

reading through it I figured out how the app operates and what functions are called, this is what the app looks like when launched:

![screenshot](/img/crackmes/stonks/471edcd1921ee3b2e74f1e53db97dc1d.png)

so here I kept trying to overflow it but I could never get it to work, so then I went back to the source code and traced how the functions were called and what they did on a deeper level and I saw this:

![screenshot](/img/crackmes/stonks/0cd91bea967b7bf70e342063b6625e82.png)

after asking for our api token, this is a format string vulnerability

![screenshot](/img/crackmes/stonks/35979c67b83463ff42b6c51c81a56bd1.png)

so I thought since I do not know if the flag is already on the stack, I might as well try to put that output into cyberchef and convert it from hex:

![screenshot](/img/crackmes/stonks/817892a1be0e8e8b07fe7f9fdb56153c.png)

the flag is right there, you just have to find the proper way to build it 

academy{I_l05t_4ll_my_m0n3y_fb07####}
