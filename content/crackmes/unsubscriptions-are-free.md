---
title: "Unsubscriptions Are Free"
date: 2026-12-14
platform: "OffSec PG"
category: "pwn"
difficulty: "Hard"
points: 100
arch: "x86"
format: "ELF"
time: "1 hr"
minutes: 60
tags: ["heap", "use-after-free", "malloc"]
class: ["Heap"]
---
`file vuln`
![screenshot](/img/crackmes/unsubscriptions-are-free/84941dccb4d938a89ff6643db3d34a49.png)

`checksec vuln`
![screenshot](/img/crackmes/unsubscriptions-are-free/13ae97ae7eb84989a544458eff779498.png)

this is what the program outputs when we run it:
![screenshot](/img/crackmes/unsubscriptions-are-free/ab9ec0e17cdba6f3bc821a78f81d3b81.png)

opening the binary up in ghidra, we see this:
![screenshot](/img/crackmes/unsubscriptions-are-free/976f7a792561e2154ec6a77307e84087.png)

the function that handles all of the info is called processInput():
![screenshot](/img/crackmes/unsubscriptions-are-free/23aa186b989132182dd31cf618fc73bd.png)

so the function that prints out the flag is called `s`, it is also the function that leaks memory:
![screenshot](/img/crackmes/unsubscriptions-are-free/2d81301832ed902ff85c6be1141f1492.png)

here is the `s` function itself:
![screenshot](/img/crackmes/unsubscriptions-are-free/b2c2688fd1c998c82a8f5d8ee9a20081.png)

Now, due to the `malloc` in the ghidra, I will assume that this is a UAF vulnerability, since we can make an account, then delete it and use that memory for getting the flag.

Ok so the final goal here is to call the `hahaexploitgobrrr` function, which inherently will print the flag

the breakdown of all the options that the program offers us are exactly like this but translated to the vulnerability language:

(S) leaks the `hahaexploitgobrrr` address
(I) `free()`'s the `user` object
(M) creates a user account and sets `user -> username`
(P) a useless option
(L) leaves a message which reads 8 bytes into a new `malloc(8)` chunk
(E) exits the program

so following my assumption and previous workflow, here is how we can exploit this:

(S) Leak the address of `hahaexploitgobrrr`
(I) free the user object
(L) and finally leave a message

So in ghidra, lets specifically look for the `malloc` and `free` instructions to then set up breakpoints in gdb

(the address right after malloc, the `malloc` in the `main` function)
1. 0x80497e5
![screenshot](/img/crackmes/unsubscriptions-are-free/932686382462e3d9513822e31c0cf93d.png)

(the address right after free, the `free` in the `i` function)
2. 0x8049689
![screenshot](/img/crackmes/unsubscriptions-are-free/0cbf5b9bd225b0c3e0c8ddc8867c3454.png)

(the address right after malloc, the `malloc` in `leaveMessage` function)
3. 0x80494ed
![screenshot](/img/crackmes/unsubscriptions-are-free/500a643a33ab4ae7ecd093a1e93a0f31.png)


Now, in pwndbg
![screenshot](/img/crackmes/unsubscriptions-are-free/39cbda604a2ebd6ae189b05c8849fb73.png)

Now, if we do `r` and run the program, we will see in the `EAX` what address has been allocated for the malloc, in this case it is `0x804d1a0`
![screenshot](/img/crackmes/unsubscriptions-are-free/8d79cef98562a3c19fea31c374d54494.png)

After that, if we do `c` and go to the `free` breakpoint, we will also have to press `I` as we continue because that is the `(I)nquire about account deletion` option

Finally, if we do `l` and leave the message, I can confirm that the program is indeed reusing the same chunk of heap to allocate whatever we put into the `l` input 
![screenshot](/img/crackmes/unsubscriptions-are-free/0c5339ddb5de27a6c4aa09cf2141af0f.png)

so after doing all of the analysis, I assembled the following pwntools script:
![screenshot](/img/crackmes/unsubscriptions-are-free/64e3361e78d31b902b835026397c7667.png)

and here it is executing:

![screenshot](/img/crackmes/unsubscriptions-are-free/3a616845b21d207c1d15539a3ddde4d3.png)
