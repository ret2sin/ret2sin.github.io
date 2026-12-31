---
title: "clutter-overflow"
date: 2026-12-11
platform: "picoCTF"
category: "pwn"
difficulty: "Medium"
points: 40
arch: "x86-64"
format: "ELF"
time: "30 min"
minutes: 30
tags: ["buffer overflow", "overwrite variable", "deadbeef"]
class: ["Buffer overflow"]
---
`file chall`
![screenshot](/img/crackmes/clutter-overflow/ec6891a31aa392504a05834b1ffccc42.png)

`checksec chall`
![screenshot](/img/crackmes/clutter-overflow/2290d535a3e5c830cf0a7ceee45c1572.png)

this is what we see when launching the program:
![screenshot](/img/crackmes/clutter-overflow/b62e015fa9590860af9d8a58d18de35c.png)

very quickly I found that the buffer size is 264 bytes, so if we just simply do `cyclic 264` we are out of the buffer

the win condition is that `local_10` has to equal `0xdeadbeef`

so after some struggle on my local machine, when running the program in pwndbg I managed to get the flag by simply tracking the variable that was compared to 0xdeadbeef and running the command `set *(unsigned long *)($rbp - 8) = 0xdeadbeef`

then also verified it with `x/gx $rbp-8`

![screenshot](/img/crackmes/clutter-overflow/f51664ed0a82416611e9bf47184e34a0.png)

now to get it to run remotely

this code via python3 worked:
![screenshot](/img/crackmes/clutter-overflow/e08bbe907dbe519abdbde2d46ba9b24a.png)

 and now on a real remote server:
![screenshot](/img/crackmes/clutter-overflow/911f358fd85de0c82296c60ae186bf73.png)


also the reason why just typing in or pasting 264 A's and then the bytes of 0xdeadbeef doesnt work is because no matter how hard we try, as users we will always send ASCII characters, whereas the python command *emits* (-e) the actual raw bytes ef be ad de into the pipe
