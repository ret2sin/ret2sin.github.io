---
title: "Gatekeeper"
date: 2026-12-05
platform: "picoCTF"
category: "rev"
difficulty: "Medium"
points: 10
arch: "x86-64"
format: "ELF"
time: "6 min"
minutes: 6
tags: ["input validation", "hex", "cyberchef"]
technique: ["Input validation"]
---

**Goal:** pass the numeric-code check so `reveal_flag()` runs.

## Recon

![file](/img/crackmes/gatekeeper/checksec.png)

## Static analysis

`main`, renamed. `reveal_flag()` runs only when the value is between 1,000 and 10,000 **and** the string you typed is exactly 3 characters:

![main](/img/crackmes/gatekeeper/main.png)

A plain decimal like `1001` is 4 characters, so it fails the length check. The trick: pass a 3-character hex value. `strtol(..., 0x10)` reads base 16, so `3e9` (= 1001) or `fff` (= 4095) is 3 characters and in range.

![access granted](/img/crackmes/gatekeeper/access-granted.png)

## Decoding the flag

The flag comes back scrambled with `pi_co_ctf` padding woven in. Reverse it and strip the padding:

```bash
echo "<scrambled>" | rev | sed 's/pi_co_ctf//g'   # un-reverse, then remove the filler
```

![decoded](/img/crackmes/gatekeeper/decode.png)
