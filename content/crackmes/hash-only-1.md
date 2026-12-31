---
title: "hash-only-1"
date: 2026-12-13
platform: "picoCTF"
category: "rev"
difficulty: "Medium"
points: 50
arch: "x86-64"
format: "ELF"
time: "30 min"
minutes: 30
tags: ["privesc", "PATH hijack", "setuid"]
class: ["Strings & patching"]
---
had to perform this one on a web shell due to the connection always closing when trying to do it from my home system

`file flaghasher`
![screenshot](/img/crackmes/hash-only-1/cd2d013a1677b49cbb7a060914d342ce.png)

`checksec flaghasher`
![screenshot](/img/crackmes/hash-only-1/480600d0011501635ae0100efc8e0311.png)

here is what it does when we try to run it:
![screenshot](/img/crackmes/hash-only-1/e117e94212a776bb9670a259d2f27489.png)

ok so since it is compiled and we do not have ghidra on this machine, I realized that first we need to look at it with `strings` and only move forward if we don't find anything there.

also, again back from my old pentesting days, I can remember that if a command runs like this then we can just forge a command that it will run from our PATH, so if we literally make a fake md5sum command that will just read flag or pop shell and then set it it to the default path, then the script will run OUR `md5sum` instead of the systems.

first,
`echo -e '#!/bin/bash\ncat "$@"\n/bin/md5sum "$@"' > md5sum`
`chmod +x md5sum`

then,
`PATH=.:$PATH ./flaghasher`

(since previously I was running a local version of flaghasher, I could not even get the md5sum of the flag, so lets connect to the actual port where there is a flag)

here is the workflow connected to the machine:

![screenshot](/img/crackmes/hash-only-1/17f0641fd7d07b59783a929392e424db.png)

here is the flag:

![screenshot](/img/crackmes/hash-only-1/ab754fb5d1b5a6c009547a73b92ece46.png)
