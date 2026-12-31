---
title: "crackme-py"
date: 2026-12-13
platform: "picoCTF"
category: "rev"
difficulty: "Medium"
points: 50
arch: "python"
format: ".py"
time: "30 min"
minutes: 30
tags: ["python", "rot47", "cipher"]
class: ["Encoding & crypto"]
---
this is a python code that we just have to reverse engineer, after downloading it and opening it in vscode via `code crackme_gen.py` I spot that it is encoded in ROT47 cipher.

the entire encode function is in plain sight in the source code:
![screenshot](/img/crackmes/crackme-py/4215c4f00da557d4e9c68c13b6e9452d.png)

even more so, at the top of the function there is the secret key:
![screenshot](/img/crackmes/crackme-py/ed92d83c83f3a25743b5dbdb8b7239aa.png)

and when I pasted it into cyberchef and applied the ROT47 recipe, I got this:
![screenshot](/img/crackmes/crackme-py/b97949eeb8622ac9cf422189577e15b4.png)

without even launching the program we have the flag.
