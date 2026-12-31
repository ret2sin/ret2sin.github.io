---
title: "keygenme-py"
date: 2026-12-13
platform: "picoCTF"
category: "rev"
difficulty: "Medium"
points: 50
arch: "python"
format: ".py"
time: "30 min"
minutes: 30
status: "wip"
tags: ["python", "fernet", "keygen", "sha256"]
class: ["Encoding & crypto", "Logic reversing"]
---
This is a python file, I launch it in VScode, here is what it prompts:

![screenshot](/img/crackmes/keygenme-py/78856c1b5c9b034ba4b6454ff4c22a21.png)

before trying all the inputs I can already spot a lot of interesting info within the code, we are practically given the first part of the flag, we are only left to decode the middle part of it.

the full key is constructed from 3 parts as seen here:

![screenshot](/img/crackmes/keygenme-py/8e3671d19eda3c8cc159e22e080cb0cd.png)

So within the program if we press `c`, we will be prompted to enter our license key, and the program will call the following function:
![screenshot](/img/crackmes/keygenme-py/2af91896b10cee276011bb4d9e21fa1a.png)

looking at the `decrypt_full_version` function we can see this:
![screenshot](/img/crackmes/keygenme-py/b0468db95e567901a9ba212485268ff5.png)

it takes our input as `key_str`, encodes it into base64, then passes it to fernet and that 

here is another part that is interesting about this program, it takes the `username_trial` and converts to a sha256 hash:
![screenshot](/img/crackmes/keygenme-py/25c30facbc0419151b082d07bb1a0c65.png)

*heavy scripting follows*
