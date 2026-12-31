---
title: "Safe Opener"
date: 2026-12-17
platform: "picoCTF"
category: "rev"
difficulty: "Medium"
points: 50
arch: "Java"
format: ".class"
time: "30 min"
minutes: 30
tags: ["java", "class decompile", "base64"]
class: ["Strings & patching", "Encoding & crypto"]
---
In this challenge we are given a .class file, a .class file is basically a compiled binary file containing Java bytecode.

So if we simply decompile this file, we will be able to inspect it

I browsed to `https://www.javadecompilers.com/`, put the file in, and was show this:

![screenshot](/img/crackmes/safe-opener-class/1dd8ea8a313749cd3ed943eaa4875f73.png)

the flag is quite literally right there hardcoded into the program that is encoded with a base64 encoding if we actually run the program
