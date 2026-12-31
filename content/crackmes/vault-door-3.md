---
title: "vault-door-3"
date: 2026-12-17
platform: "picoCTF"
category: "rev"
difficulty: "Medium"
points: 50
arch: "Java"
format: ".java"
time: "30 min"
minutes: 30
tags: ["java", "scramble", "index reorder"]
class: ["Logic reversing"]
---
In this challenge we are given a .java file, I instantly opened the file in VScode and saw this:

![screenshot](/img/crackmes/vault-door-3/46afef8ea908ef71db9b56c634fa64a9.png)

basically what the program does is it first checks the length of the password to be exactly 32 characters long, if it's not that long, then it immediately returns false.

What the script itself does is verifies that our input matches the string `jU5t_a_sna_3lpm16gd4e_u_4_m7re42` after all the other manipulation the program does with our input

since this script is so simple, we can literally recreate it almost identically in python and here is what we get:

```python
def crack(password):
    if not len(password) == 32:
        return False
    buffer = [""] * 32

    for i in range(8):
        buffer[i] = password[i]

    for i in range(8, 16):
        buffer[i] = password[23 - i]
    
    for i in range(16, 32, 2):
        buffer[i] = password[46 - i]
    
    for i in range(31, 16, -2):
        buffer[i] = password[i]
    print(''.join(buffer))

crack("jU5t_a_sna_3lpm16gd4e_u_4_m7re42")
```

and after we run it locally, we get this:

![screenshot](/img/crackmes/vault-door-3/1d5bdb780b7c57d3c0edd3363700a2cf.png)

if we just encase that value into `academy{...}` then we will be able to get the flag
