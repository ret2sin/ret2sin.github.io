---
title: "Bypass Me"
date: 2026-12-06
platform: "picoCTF"
category: "rev"
difficulty: "Medium"
points: 30
arch: "x86-64"
format: "ELF"
time: "20 min"
minutes: 20
tags: ["xor", "password check", "ssh"]
class: ["Encoding & crypto"]
---

**Goal:** no binary exploitation — recover the password a check compares against, which is just stored bytes XORed with a constant.

## Recon

![file](/img/crackmes/bypass-me/file.png)

![checksec](/img/crackmes/bypass-me/checksec.png)

## Static analysis

In Ghidra, the `decode_password` function sanitizes my input and compares it against `out`, where `out` is 11 stored bytes XORed with `0xaa`.

## Recover the password

XOR the stored bytes back:

```python
enc = [0xf9, 0xdf, 0xda, 0xcf, 0xd8, 0xf9, 0xcf, 0xc9, 0xdf, 0xd8, 0xcf]  # bytes pulled from Ghidra
print(''.join(chr(b ^ 0xaa) for b in enc))  # XOR each byte back with the key 0xaa
```

![recovered password](/img/crackmes/bypass-me/password.png)

SSH in with it and read the flag:

![flag over ssh](/img/crackmes/bypass-me/flag.png)

## Lessons

- A single-byte XOR against a hardcoded table is the whole "check" more often than not — pull the bytes, XOR, done.
