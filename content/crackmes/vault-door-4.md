---
title: "vault-door-4"
date: 2026-12-17
platform: "picoCTF"
category: "rev"
difficulty: "Medium"
points: 50
arch: "Java"
format: ".java"
time: "30 min"
minutes: 30
tags: ["java", "decimal hex octal", "ascii"]
class: ["Encoding & crypto"]
---
In this challenge we are given a .java file which simply checks for a password when we launch it:
![screenshot](/img/crackmes/vault-door-4/ebfa010c2c7dfa32d4a5cdd27a2c7c3d.png)

If we inspect the .java source code in VSCode, then we can find a loop that compares 32 bytes from the array `myBytes` to the input:
![screenshot](/img/crackmes/vault-door-4/4e6ff777820bc02fe936f14b1cc9413d.png)

now, if we go through each row, im pretty sure we can get the password:

1st row: decimal to ASCII:
![screenshot](/img/crackmes/vault-door-4/3ad8cae6ed9a4e5014fcbf787e299ede.png)

2nd row: hex to ASCII:
![screenshot](/img/crackmes/vault-door-4/25ff05f9d997361bab3a9b673ad952c3.png)

3rd row: octal to ASCII:
![screenshot](/img/crackmes/vault-door-4/19e7bd8b421e5ad1ddddede4beff3125.png)

4th row: ASCII to ASCII:
just `6aaf####`

so the final string from all of these rows is:

`jU5t_4_bUnCh_0f_bYt3s_136aaf####` last 4 censored simply because they're the value to the flag

the program would not launch but if you wanted to get the full flag via the program officially, this is how you would do it:

```python
from pwn import *

p = process(['java', 'vaultdoor4'])
p.sendline(b'jU5t_4_bUnCh_0f_bYt3s_136aaf3703')
```
but officially, the password I found is the flag itself, so just encase it into the flag standard and we can submit it as:

`academy{jU5t_4_bUnCh_0f_bYt3s_136aaf####}`
