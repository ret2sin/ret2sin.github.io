---
title: "timer"
date: 2026-12-16
platform: "picoCTF"
category: "rev"
difficulty: "Medium"
points: 50
arch: "Android"
format: "APK"
time: "6 min"
minutes: 6
tags: ["apk", "versionName", "manifest"]
class: ["Strings & patching"]
---
In this challenge we are only given a .apk file called `timer.apk`

so because I have never analyzed a .apk before, I just opened the first website that came up after I searched up `analyze .apk online`, and after uploading this file to the website, the versionName was literally the flag:

![screenshot](/img/crackmes/timer/656fae08394895957c7effdb26d53c3d.png)
