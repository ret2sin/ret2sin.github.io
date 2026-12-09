---
title: "Monsignors Crackme"
author_handle: "Monsignor"
date: 2026-11-09
platform: "crackmes.one"
difficulty: "Easy"
category: "rev"
minutes: 6
points: 5
arch: "x86-64"
format: "PE (Windows)"
time: "6 min"
technique: ["Hardcoded secret"]
---

**Goal:** find the password.

## Triage

```bash
chmod +x hello.exe
wine hello.exe      # prompts for a password
```

## Solution

`strings hello.exe` dumps a lot of output. The program prints "Access denied" on a wrong guess, so filter for that and number the lines:

```bash
strings hello.exe | grep -ni access    # "access" shows up around lines 340-350
strings hello.exe | nl                 # number every line to jump straight there
```

The password sits right after the "Enter password:" prompt string:

![lines 343-347 of the strings output](/img/crackmes/monsignors-crackme/strings-nl.png)

Password: `secret`.

Shortcut once you know it's there:

![grep for it directly](/img/crackmes/monsignors-crackme/strings-grep.png)
