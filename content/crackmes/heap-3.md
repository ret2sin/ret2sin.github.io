---
title: "heap 3"
date: 2026-12-13
platform: "picoCTF"
category: "pwn"
difficulty: "Medium"
points: 50
arch: "x86-64"
format: "ELF"
time: "30 min"
minutes: 30
tags: ["heap", "use-after-free", "overflow"]
class: ["Heap"]
---
`file chall`
![screenshot](/img/crackmes/heap-3/06435a32b1e0acc51893e9386c9926d5.png)

`checksec chall`
![screenshot](/img/crackmes/heap-3/18201639e8fb41dab6e9e3666ad31028.png)

this is what the program prints:
![screenshot](/img/crackmes/heap-3/96689dc2c06ac7b5ea79ed7a0df29f0c.png)

im assuming this is a use after free

ok so the checkwin() function checks if x is identical to 'pico' and stores it in flag, and if they are identical then we get the flag

![screenshot](/img/crackmes/heap-3/558eaf3f4a37e2f6953b94323c148d8e.png)

ok so the way this Use-After-Free vuln will work here is because the free_memory() is associated with x, so if we just call check_win() right after, then x->flag can be accessed.

but also this is a buffer overflow because of the (even if the flag is 5 bytes assigned at the start of the program) alloc function, so we can just overwrite memory adjacent to alloc

so if we get to the alloc via buffer overflow, we can just overwrite the value that is checked in the check_win() function

here is the workflow:

1. launch ./chall
2. press 5 to free `x`
3. press 2 to allocate a new block of memory (assuming it uses the same x as previously occupied)
4. because the `object` in the source file has a total of 35 bytes, we will also write in 35 bytes (you could do more like 40) when allocating the amount for the object
![screenshot](/img/crackmes/heap-3/9e119af6151eaf4df735f24d987900a7.png)
5. and according to the screenshot above, we will send 30 bytes of info + pico, thats because the last 5 bytes of the are the flag, and also we cant do 31 bytes of padding because the 35th byte is the null byte

![screenshot](/img/crackmes/heap-3/affca31ce8a2d2ea82c88beafdb4fc8f.png)

and here is the pwntools script to execute it with ease:

![screenshot](/img/crackmes/heap-3/6d369bc1c902095b2c489041933280c0.png)

here is the flag:
![screenshot](/img/crackmes/heap-3/7e8bd52e0f297e1cb63a2021159018bc.png)
