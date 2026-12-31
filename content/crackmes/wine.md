---
title: "wine"
date: 2026-12-30
platform: "picoCTF"
category: "pwn"
difficulty: "Hard"
points: 70
arch: "x86"
format: "PE"
time: "1 hr"
minutes: 60
tags: ["windows", "wine", "ret2win", "gets"]
class: ["Buffer overflow"]
---
`file vuln.exe`
![screenshot](/img/crackmes/wine/b8935462853dae10aef648ddbdd081f0.png)

and we cannot execute a checksec because this is a `.exe` file, but instead we can use `rabin2 -I vuln.exe`
![screenshot](/img/crackmes/wine/e7ab6248f151ed13648f1977074e5744.png)

just to get an idea of the program

After executing it with `wine` I saw this:
![screenshot](/img/crackmes/wine/6e3bc9514b29e42d3b989fd0b65c14aa.png)

okay so it quite literally just asks for input, let's analyze it in ghidra

the `main()` calls to `vuln()`:
![screenshot](/img/crackmes/wine/14ea6f6c2647e753c54ac8e7637dd500.png)

and `vuln()` looks like this:
![screenshot](/img/crackmes/wine/1eac9e9c308ce5bf5e81bbcc11291019.png)

instantly I see the buffer size which is 136, which .exe programs take a p32() so that means we have an overflow at 140. But also the fact that the program uses `gets()`, this is a simple buffer overflow, but not to assume I will verify everything via manual inputs

first `cyclic 200` to find the crash offset.

after launching the program via `wine vuln.exe` and manually inputting the payload of `cyclic 200`, we have this pop up
![screenshot](/img/crackmes/wine/98ab3538d3cbc361367d5a886038d862.png)

and if we look at `show details` we will see this:
![screenshot](/img/crackmes/wine/993738592e53aa32a74aa5c47296d45d.png)

but we only really care about this:
![screenshot](/img/crackmes/wine/71425986bb74944f03bc3dd60102cbe8.png)

that means it crashed at `0x6261616b`, which is `baak`, but because of endianness we need to look for `kaab`, and if we manually analyze the `cyclic 200` payload, we can see this:
![screenshot](/img/crackmes/wine/7a11fc97bc12323aa291f2fba30dc233.png)

all of the highlighted letters end up adding up to a total of 140, means our offset is 140 before our input overflows into the EIP

and so, within ghidra I also found a `win()` function which prints out the flag

the address of the win function within this binary is `0x40151c`
![screenshot](/img/crackmes/wine/321c5beaa3a63c5d0c71c331c2b85477.png)

so now, knowing the offset and the address of win, and also the fact that we have to execute with `wine`, I wrote this `pwntools` script:

![screenshot](/img/crackmes/wine/9bc9e5291304ef79ba5face355761bfa.png)

it is very simply but that is truly all you need, because if we just execute that, we get this output:
![screenshot](/img/crackmes/wine/7f7272cc12170e7cbf29595b41aa1d21.png)

we successfully printed out the flag on our local system

but if we just change one line so that it is now on a remote connection
![screenshot](/img/crackmes/wine/86fe28cb7e188b0d52fc06a79772f240.png)

then we get this result:
![screenshot](/img/crackmes/wine/916a1fc695dc5d7e2dc5e32a76e57bd0.png)

and that is the flag
