---
title: "Secure Password Database"
date: 2026-11-09
platform: "picoCTF"
category: "rev"
difficulty: "Medium"
points: 10
arch: "x86-64"
format: "ELF"
time: "1 h"
minutes: 60
tags: ["xor", "djb2 hash", "oob read"]
vuln: ["Out-of-bounds read"]
technique: ["XOR decoding"]
---

**Goal:** enter the right hash to get the program to print `flag.txt`.

## Triage

The program asks for a password, how many bytes long it is, then a hash:

![first run: password, length, hash prompt](/img/crackmes/secure-password-database/run-local.png)

## Static analysis

In Ghidra, the part that opens the flag. I renamed some variables for readability:

![the flag branch in main](/img/crackmes/secure-password-database/flag-branch.png)

There's also a `hash` function and a `make_secret` function:

![hash()](/img/crackmes/secure-password-database/hash.png)

![make_secret()](/img/crackmes/secure-password-database/make-secret.png)

So if I enter the right hash of the stored secret, I get the flag.

## Poking at it

Basic inputs first:

![a normal 7-byte run](/img/crackmes/secure-password-database/short-input.png)

Then I lied about the length to see if it leaks anything:

![asking for 100 bytes prints way past the password](/img/crackmes/secure-password-database/leak-remote.png)

It does. Back to Ghidra to reverse the whole thing:

![main with everything renamed](/img/crackmes/secure-password-database/main-renamed.png)

## How it works

1. **`main`** stores an obfuscated secret on the heap, then prints as many bytes of the buffer as you claim your password has. That's an out-of-bounds read that leaks the secret. It parses the hash you type with `strtoul(..., 10)`.
2. **`make_secret`** decodes the 12-byte secret (`"iUbh81!j*hn!"`) by XORing `obf_bytes` with `0xaa`, null-terminates it, and passes it to `hash`.
3. **`hash`** is 64-bit djb2 (start at `0x1505`, then `h = h * 33 + c`). The secret hashes to `15237662580160011234`.
4. **`main`** compares that with your input and prints `flag.txt` if they match.

## Solve

![entering the hash prints the flag](/img/crackmes/secure-password-database/solve.png)
