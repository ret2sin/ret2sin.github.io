---
title: "two-sum"
date: 2026-12-10
platform: "picoCTF"
category: "rev"
difficulty: "Medium"
points: 30
arch: "x86"
format: "ELF"
time: "12 min"
minutes: 12
tags: ["integer overflow", "signed overflow"]
class: ["Logic reversing"]
---
this was a simple challenge that just prompted us this:
![screenshot](/img/crackmes/two-sum/0e4aad6ba371e814ae517450314cf1ce.png)

Computers store signed integers in a fixed 32-bit size where the first bit acts as a negative sign, so adding past the maximum positive value flips that bit to 1 and wraps the sum into a negative number

so if we just do 

n1 = 2147483647
n2 = 1

Because 2147483647 > -2147483648, the condition n1 > n1 + n2 evaluates to true.

![screenshot](/img/crackmes/two-sum/42bf4306dc88ab422edca2ca29109c7d.png)
