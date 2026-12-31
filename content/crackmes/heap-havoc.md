---
title: "Heap Havoc"
date: 2026-12-30
platform: "picoCTF"
category: "pwn"
difficulty: "Hard"
points: 80
arch: "x86"
format: "ELF"
time: "1.5 hr"
minutes: 90
status: "wip"
tags: ["heap", "overflow", "winner", "puts"]
class: ["Heap"]
---
`file vuln`
![screenshot](/img/crackmes/heap-havoc/b2e7d786b3504ea073c212ac7f918b31.png)

`checksec vuln`
![screenshot](/img/crackmes/heap-havoc/ad822b4e29771095262437ccd16660f3.png)

and here is what we get when we launch the program:
![screenshot](/img/crackmes/heap-havoc/38741a2b6220cb50adc05d971aeed31b.png)

and here it is with inputs:
![screenshot](/img/crackmes/heap-havoc/1587b97f66b9898e81016e80f7a94ee3.png)

looking at the source code file, I can see that this binary opens a `flag.txt` file, meaning this is not a challenge where we have to somehow get our own shell

![screenshot](/img/crackmes/heap-havoc/3bf507a50fe9991181e4c284964bb4f3.png)

and it does so in the function called `winner()`

the struct that the program uses for assigning values within the allocated values per name looks like this:
![screenshot](/img/crackmes/heap-havoc/77d2c2b2ae0cdac248f67cc4344786de.png)

and the main `malloc`'s look like this:
![screenshot](/img/crackmes/heap-havoc/b4a4b1f651b41201663d5bd098e90022.png)

Ok so after messing around with the binaries in `stepframe` (that's a project of mine check it out on https://ret2sin.dev/stepframe/) I found out that the heap blocks are 24 bytes:

![screenshot](/img/crackmes/heap-havoc/cef3a19b670f894759d4caf21f300b19.png)

And if we just send the payload of b'A' * 20 + p32(0x8049206), then we are able to put the `winner()` address on the stack, which is already progress, and `0x8049206` is the address of the `winner` function

so, by writing this script:

```python
from pwn import *
context.binary = elf = ELF('/home/sin/Downloads/havoc/vuln')
context.log_level = 'debug'

payload = b'A'*20 + p32(0x8049206)
p = gdb.debug([elf.path, payload, b'arg2'])
p.interactive()
```

I was able to get this output:
![screenshot](/img/crackmes/heap-havoc/e9ab954caaac0452d515da513386dc26.png)

so now, since we literally have the `winner()` function on the stack, we can try to put something into `arg2` to print it out, because the program first reads the `arg1` and then `arg2` so it would make sense to first get the flag on the stack and only then print it out

with `objdump -R vuln` I got this:
![screenshot](/img/crackmes/heap-havoc/cd013e67ec2c4a43a5687af50eb04c8a.png)

and here exactly we are looking for `puts()` to print out the flag, and we can find it at `0x804c02c`
