---
title: "unpackme.py"
date: 2026-12-14
platform: "picoCTF"
category: "rev"
difficulty: "Medium"
points: 50
arch: "python"
format: ".py"
time: "30 min"
minutes: 30
tags: ["python", "fernet", "patch"]
class: ["Strings & patching"]
---
opening the .py file I can see that it uses Fernet.

Very short guide on Fernet:

`"Fernet is a symmetric authenticated encryption implementation in Python's cryptography library that uses AES-128 in CBC mode with HMAC-SHA256 to guarantee that byte data cannot be read or altered without a secret 32-byte key. To use it in an application, generate a URL-safe base64-encoded key via Fernet.generate_key(), instantiate f = Fernet(key), and pass byte strings directly to f.encrypt() and f.decrypt() (optionally enforcing a ttl parameter for expiring tokens)."`

So as I was looking through the problem, I see this line:
![screenshot](/img/crackmes/unpackme-py/b1df1638ac581e3e7862365ad90eb0e3.png)

and if it executes a decode, why not just change it to print so that we print the decode? That is exactly what I tried

and that is how we get the flag:

![screenshot](/img/crackmes/unpackme-py/82a98337180c7f82593558a9174e34c0.png)
