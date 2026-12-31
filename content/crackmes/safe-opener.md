---
title: "Safe opener"
date: 2026-12-13
platform: "picoCTF"
category: "rev"
difficulty: "Medium"
points: 50
arch: "Java"
format: ".java"
time: "30 min"
minutes: 30
tags: ["java", "base64", "hardcoded key"]
class: ["Strings & patching", "Encoding & crypto"]
---
this is a .java file, so we can just read the source code

in the source code I immediately see that there is an encoded key:
![screenshot](/img/crackmes/safe-opener/d000cc22ba8b41065c10ed5689945548.png)

I can also see that we only get three tries to try to open the safe, otherwise we will run out of attempts and not be allowed to try again in the singular instance of opening the app.

The code literally tells us that it is base64 encoded so I went ot cyberchef, picked the recipe `From Base64` and pasted it to get this result

that is the password for the program

![screenshot](/img/crackmes/safe-opener/ee2c2b1511dea434d6668b01a8829988.png)

now just ran it in the terminal via `code SafeOpener.java` to confirm that it works:

![screenshot](/img/crackmes/safe-opener/f7081c55853f89e79f77d5d2685a781e.png)
