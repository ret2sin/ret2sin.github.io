---
title: "Guessing Game 1"
date: 2026-12-10
platform: "picoCTF"
category: "pwn"
difficulty: "Hard"
points: 50
arch: "x86-64"
format: "ELF"
time: "1 hr"
minutes: 60
tags: ["rop", "ret2syscall", "buffer overflow", "execve", "bss"]
class: ["ROP"]
---
i renamed the file to `vuln` for ease of reuse

`file vuln`
![screenshot](/img/crackmes/guessing-game-1/f6407faca1f17c677db0646424f173fc.png)

`checksec vuln`
![screenshot](/img/crackmes/guessing-game-1/8910809cf147a17eacdc64c7a5715756.png)

this is the initial output
![screenshot](/img/crackmes/guessing-game-1/fed0e2aba72b1d00875a7303118bdbfb.png)

after running a guessing script we get this
![screenshot](/img/crackmes/guessing-game-1/9e5a2a78e3b74f45587267a590f4137b.png)

then it asks us for the name, and if we input the name the program just congratulates us and repeats the entire program once again

while looking through ghidra main() i found this:

![screenshot](/img/crackmes/guessing-game-1/4c9effa4ea8f31b65f9a9f92c03882be.png)

the do_stuff() is this:
![screenshot](/img/crackmes/guessing-game-1/140e5a19a28a7b7d6d26c99d4ea917b2.png)

okay so after messing around in pwntools, I came up with this script, but this is a temporary placeholder because all it does is just jump back to win():
![screenshot](/img/crackmes/guessing-game-1/51eee2d6fe2ff473cff39280c2819be9.png)

okay so my assumption that this is shellcode was wrong, there is no RWX region here, no executable memory for the shellcode to run in.

so my final guess is that the intended solution is ROP.

basically we are not going to be running injected code, instead, we are going to chain existing executable bytes to make a `read` + `execve` syscall.

I thought this challenge was one of the more interesting ones by far so here is the full explanation:

First we have to brute force the game loop, that is a simple while until read loop that will just send numbers from 0-100 and then once it reads "congrats" it will stop and wait for next instructions

The main overflow here is that `Name?` reads more bytes than its buffer holds, 120 bytes of A fills the buffer + saved RBP, and the next 8 bytes land on the saved return address which is the slot the CPU pops into RIP when function returns. Control that slot means you control execution, since there is no canary (nothing guards that slot) and no PIE (fixed addresses) that makes this challenge specifically focused on that vulnerability

Why ROP and not shellcode, NX is on, there is no memory that's both writable and executable, You can inject bytes but you can't run them, so that's that.

The goal is `execve('/bin/sh',NULL,NULL)`. A shell is one syscall: execve with the string `/bin/sh` as the first argument. Two problems tho:
1. execve needs a pointer to the string, /bin/sh - but that string isn't in the library, and even if it was, you would need its address. So instead, just write it yourself into a known location
2. NO ASLR on the binary (no PIE), so bss which is a static writable region, sits at a fixed, known address. That is basically our scratchpad

so the full plan is in two steps done as one chain:
Step 1 - read(0, bss, 8): make a syscall that reads 8 bytes from stdin into bss. After the chain is sent, you type /bin/sh\x00 on stdin, and it lands at bss. Now '/bin/sh` exists at a known address
Step 2 - execve(bss, 0, 0): call execve with first arg = bss (your string), second and third are null, shell spawns here

for the ROP part, a call like `read(0, bss, 8) needs a 0 in RDI, bss in RSI, and an 8 in RDX, then jump to read. You set each register with a pop reg; ret gadget - pop grabs the next value off your stack, and ret moves to the next gadget
```
pop rdi; ret → 0     # arg 1
pop rsi; ret → bss   # arg 2
pop rdx; ret → 8     # arg 3
address of read      # call it
```

so the full workflow in short steps is (after we brute force the trivial 1-100 check):
1. `Name?` read overflows; the vulnerable function hits `ret`.
2. `ret` pops the first gadget address of fyour padding boundary -> chain starts
3. Gadgets load RDI/RSI/RDX, then jump to `read`. `read` blocks waiting for stdin
4. Your `p.send(b'/bin/sh\x00') feeds it -> "/bin/sh" written to `bss`. `read` returns
5. `read`'s own `ret` continues into the next part of the chain - the execve setup. (This is exactly why you don't need to loop back to `main`: one `ret` flows straight into the next gadget.)
6. Gadgets load RDI=`bss`, RSI=0, RDX=0, call `execve`.
7. Kernel replaces the process with `/bin/sh`. `p.interactive()` drops you into it.
