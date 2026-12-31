---
title: "vault-door-6"
date: 2026-12-18
platform: "picoCTF"
category: "rev"
difficulty: "Medium"
points: 50
arch: "Java"
format: ".java"
time: "30 min"
minutes: 30
tags: ["java", "xor", "byte array"]
class: ["Encoding & crypto"]
---
In this challenge we receive a .java flag, and after inspecting it in VScode I can see this:

![screenshot](/img/crackmes/vault-door-6/46d1373dde030d57acf01ae611783984.png)

the checkpassword function has a list of bytes which are then all XOR'ed by the key of `0x55`, so if we simply reverse this by just writing a simple python script:

```python
myBytes = [
            0x3b, 0x65, 0x21, 0xa , 0x38, 0x0 , 0x36, 0x1d,
            0xa , 0x3d, 0x61, 0x27, 0x11, 0x66, 0x27, 0xa ,
            0x21, 0x1d, 0x61, 0x3b, 0xa , 0x2d, 0x65, 0x27,
            0xa , 0x6d, 0x65, 0x6d, 0x66, 0x63, 0x62, 0x37,
            ]

print("".join(chr(b ^ 0x55) for b in myBytes))
```

and we get this as the output, which also serves as the flag:
![screenshot](/img/crackmes/vault-door-6/01b41bb3980779c9b5aee58f9ad23f7f.png)
