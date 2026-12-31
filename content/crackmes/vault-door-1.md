---
title: "vault-door-1"
date: 2026-12-13
platform: "picoCTF"
category: "rev"
difficulty: "Medium"
points: 50
arch: "Java"
format: ".java"
time: "30 min"
minutes: 30
tags: ["java", "password check", "scramble"]
class: ["Logic reversing"]
---
this is a .java file, so we just put it into vscode via `code VaultDoor1.java` and inspect it:
![screenshot](/img/crackmes/vault-door-1/9112ea8dc58e9c7f814dce0de751e852.png)

instantly I see a function block that is a boolean which means it's only either true or false, it is a checkPassword function, in which the password is manually constructed index by index, if we just go from zero to 31, then we can manually reconstruct the password that this program requires

also we dont really have to do it manually, this is a very very simple python script to solve

```python
print("academy{", end='')
for i in flagTtext:print(i,end="")
print("}\n")
```

the password is the flag, so the final flag (and password) turned out to be

`academy{d35cr4mbl3_tH3_cH4r4cT3r5_45e###}`
