---
title: "M1n10n'5_53cr37"
date: 2026-12-16
platform: "picoCTF"
category: "rev"
difficulty: "Medium"
points: 50
arch: "Android"
format: "APK"
time: "18 min"
minutes: 18
tags: ["apk", "strings.xml", "base32"]
class: ["Encoding & crypto"]
---
We are only given a scenario and a `.apk` file in this challenge, the `.apk` is called `minions.apk`, after analyzing it online, I didn't find any easy findings, but I did find out that this application was debuggable, I tried to put it into ghidra but it would not load for the life of me, so I just went about it differently.

After analyzing it more on online websites, I downloaded the `strings.xml`:
![screenshot](/img/crackmes/m1n10ns-secret/6d57067ce5fc5663966622392449694f.png)

`strings.xml` is basically where all .apk apps store the text that they will output to the user.

I then tried `cat strings.xml | grep -i academy` and `cat strings.xml | grep -i flag` but found nothing, so then I decided to actually open and manually inspect the `strings.xml` file

The second I opened it, I saw some weird value named `Banana`:
![screenshot](/img/crackmes/m1n10ns-secret/28d5924470ff8167b966e8c42fb93502.png)

and I mean compared to everything else within this file it looked pretty weird, and the value assigned to it was kinda weird too

So i grabbed the value `MFRWCZDFNV4XWMLUL53TI43OG5PWQNDSMRPXK3TSGR3DG3BRNY4V65DIGNPW2MDCGFWDGX3DGBSDG7I` and pasted it into cyberchef with the recipe `Magic`, I got nothing

But for some reason I thought that this looked too much like a Base## encoding, so I started checking every `From Base##` recipe in cyberchef on it:
![screenshot](/img/crackmes/m1n10ns-secret/ddf23c35bd5b6fe8be1ae2414af1040a.png)

funnily enough, right as I was about to move on, the last one I tried was the `From Base32`, and who would've know, I got the flag:

![screenshot](/img/crackmes/m1n10ns-secret/5e3a1340cede0e0d6296eab0f71cc645.png)
