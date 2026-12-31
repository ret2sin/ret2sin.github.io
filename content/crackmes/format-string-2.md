---
title: "format string 2"
date: 2026-12-19
platform: "picoCTF"
category: "pwn"
difficulty: "Medium"
points: 50
arch: "x86-64"
format: "ELF"
time: "30 min"
minutes: 30
tags: ["format string", "fmtstr_payload", "global overwrite"]
class: ["Format string"]
---
`file vuln`
![screenshot](/img/crackmes/format-string-2/ba9a547480e0358ecaaa18ae49f04eab.png)

`checksec vuln`
![screenshot](/img/crackmes/format-string-2/611396b68b76b4b11d02a5b8cfecfb85.png)

here is what we see when we launch the program:
![screenshot](/img/crackmes/format-string-2/183f73e0f7795c8fdc4ecec5e649b030.png)

after a short investigation (and from the name of the challenge), I managed to get the program to show a vulnerability:

![screenshot](/img/crackmes/format-string-2/099afa03a2ec39b58fb0e5f2b7a010d1.png)

it is a format string vulnerability, now let's see if our input sits on the stack via `AAAAAAAA.%p.%p.%p.%p...`:

![screenshot](/img/crackmes/format-string-2/eb7fc99b96be8c328802c92d79b368fc.png)

it does, and our input is on the slot 14. Now let's address the `sus` that has been getting printed continuously as we launched our program:

![screenshot](/img/crackmes/format-string-2/d468b3def3e4d7ddde549cd5e9545d44.png)

so if we put `0x67616c66` then we will be able to read the flag

So let's build the pwntools script from all of this:

![screenshot](/img/crackmes/format-string-2/165ef35c588c68d51b105a606f1ac756.png)

and here it is in action:

![screenshot](/img/crackmes/format-string-2/10424dc364286d18e84c9aadafb6d0f8.png)

here it is on the remote connection getting the flag:

![screenshot](/img/crackmes/format-string-2/dc80b4d2477d0327138b863fed1ca47e.png)


and a short explanation on format strings and the pwntools script:

in the pwntools script, first I used `elf.symbols['sus']` to find the address of the global variable `sus`

then the `fmtstr_payload(offset, {address: value}`, that is the format of the command that I send, and so the offset I found earlier was 14, and then the address (sus) I located earlier within the script, so the only thing left to do was to simply just put in the value that `sus` was waiting for, that is `0x67616c66`, and send the script after that to receive the flag
