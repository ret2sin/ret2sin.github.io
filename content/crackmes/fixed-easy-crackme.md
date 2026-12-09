---
title: "Fixed Easy Crackme"
author_handle: "Kanax01"
date: 2026-11-06
platform: "crackmes.one"
difficulty: "Easy"
category: "rev"
minutes: 6
points: 1
arch: "x86-64"
format: "PE (Windows)"
time: "6 min"
technique: ["Hardcoded secret"]
---

**Goal:** find the password.

## Triage

It's a Windows binary, so `./file` doesn't work. Ran it with `wine` instead, and it asks for a password.

## Solution

`strings` on the binary. Near the bottom of the output, sitting between the imports, is the password in plain text:

![EasyPassword, right after the imports](/img/crackmes/fixed-easy-crackme/strings.png)

Entered `EasyPassword` and it's solved.
