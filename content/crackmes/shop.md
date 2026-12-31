---
title: "Shop"
date: 2026-12-14
platform: "picoCTF"
category: "rev"
difficulty: "Medium"
points: 30
arch: "x86"
format: "ELF"
time: "30 min"
minutes: 30
tags: ["go", "integer underflow", "logic"]
class: ["Logic reversing"]
---
`file source`
![screenshot](/img/crackmes/shop/48d97fa2cb8e5b10497fd53e1a0e910f.png)

`checksec source`
![screenshot](/img/crackmes/shop/5ea893e39f088ad9f81fe45628866442.png)

here is what we get when launch `source`:
![screenshot](/img/crackmes/shop/7072f2c9453ec8a40b6f388690bf231d.png)

I am assuming we need to somehow alter our coin count to buy the `fruitful flag`

so this program is actually writen in Go, so I had to read many, and I mean many different functions of code. 

After messing with the program for about 30 minutes, I realized that we can not only put negative numbers for `buying` stock, we can also manipulate our own coins for example, this is how I got the flag

1. launch the program
2. choose any product to purchase, lets do `1`
3. when the prompt, `how many do you want to buy`, we can just type in ANY big negative number
4. that will literally add money to our account
5. after that just buy the `fruitful flag` and you have the flag

here is the entire process:
![screenshot](/img/crackmes/shop/5d1431e1a938af76973c5e481ca4b038.png)

the output we get are the decimal ASCII codes, then will decode to

`academy{b4d_brogrammer_0670b8####}`
