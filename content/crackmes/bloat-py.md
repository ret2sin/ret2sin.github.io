---
title: "bloat.py"
date: 2026-12-16
platform: "picoCTF"
category: "rev"
difficulty: "Medium"
points: 20
arch: "python"
format: ".py"
time: "30 min"
minutes: 30
tags: ["python", "deobfuscation", "password"]
class: ["Logic reversing", "Encoding & crypto"]
---
this challenge we are presented with 2 files, `flag.txt.enc` and `bloat.flag.py`, we are told to run the `.py` script in the same directory as the `flag.txt.end`

here is what happens when we run the script:

![screenshot](/img/crackmes/bloat-py/d229fa4668e457631d65403ee30d3376.png)

so this is a simple password prompter, let's open it in VScode:
![screenshot](/img/crackmes/bloat-py/a88011a4d2c78fcad8a7856cc379635e.png)

so this is an obviously very bloated script with instead of actual statements typed in, whoever made this just typed in the index of that letter in the string of "a", which basically has every symbol needed to write or create something, but since I saw this line:

![screenshot](/img/crackmes/bloat-py/cbbee90eae858497b5d38b131cdf4761.png)

I had a thought on if that returns true, then let me just check what that is, so just the line above that I wrote this line in the script:

`print(a[71]+a[64]+a[79]+a[79]+a[88]+a[66]+a[71]+a[64]+a[77]+a[66]+a[68]`

and this is what happens when we execute the program now:

![screenshot](/img/crackmes/bloat-py/1b393b2d67b51eabed6fed2e21083856.png)

interesting, `happychance` that too much seems like a password, lets rever the program back to it's default state and try that as a password:

![screenshot](/img/crackmes/bloat-py/846fb9456816221629f20a781d637a58.png)

well, that turned out to be the password and we now have the flag
