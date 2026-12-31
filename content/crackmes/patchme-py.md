---
title: "patchme.py"
date: 2026-12-16
platform: "picoCTF"
category: "rev"
difficulty: "Medium"
points: 50
arch: "python"
format: ".py"
time: "30 min"
minutes: 30
tags: ["python", "patch", "xor"]
class: ["Strings & patching"]
---
in this challenge, we are presented with 2 files, `flag.txt.enc` and `patchme.flag.py`

Just from the name I am assuming that something about the python script has to be patched, but let's try to run the program anyways:

![screenshot](/img/crackmes/patchme-py/e2fe6ace91ed4b9bc43d9f759abf078c.png)

okay this is a basic password prompt that will print out the encoded flag once we feed it the right password.

Let's open the .py file in VScode

![screenshot](/img/crackmes/patchme-py/dde829eada7b206f89a515764eebe955.png)

basically, this is a simple `if` check for the password, and it is right there, the password is `ak98-=90adfjhgj321sleuth9000`, and if we type that into the program then we will get the flag, proof as follows:

![screenshot](/img/crackmes/patchme-py/4be02d0d6172660f266bd2d08b994bb7.png)

but I wasn't quite satisfied with this solution, so I found an even easier way to get by this challenge.

if here we look at the `decryption` declared variable, it literally tells us what the flag was `xor`'ed by, so if we simply just take this exact line and bring it up to right when the program executes, then it will just immediately print the flag:

![screenshot](/img/crackmes/patchme-py/d35aee5c342aa7f54e087cc6c68b355d.png)

here is what the code I typed in, and here it is working in action:

![screenshot](/img/crackmes/patchme-py/9f9e56f627609634dfd549ff5e446b65.png)
