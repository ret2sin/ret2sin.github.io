---
title: "heap 2"
date: 2026-12-13
platform: "picoCTF"
category: "pwn"
difficulty: "Medium"
points: 50
arch: "x86-64"
format: "ELF"
time: "30 min"
minutes: 30
tags: ["heap", "overflow", "ret2win"]
class: ["Buffer overflow", "Heap"]
---
`file chall`
![screenshot](/img/crackmes/heap-2/e8664dd91c9aefbaeec1a84328c3f65e.png)

`checksec chall`
![screenshot](/img/crackmes/heap-2/324b9966ac7c02821ea7cd25df193f04.png)

what the program prints out:
![screenshot](/img/crackmes/heap-2/310001ba0b3c3667d14a750e78609b65.png)

ok so in ghidra there is a win() function

here is the ghidra:

![screenshot](/img/crackmes/heap-2/7558249aaf1b492b8a602151fb500f56.png)

case 1 is printing heap
case 2 is writing to buffer
case 3 is print x and so on

we only have 5 bytes of input for this choice but that doesnt matter to us anyways

my assumption is that we have to overwrite the return address somehow

![screenshot](/img/crackmes/heap-2/59bbbfc4f68e528787dd71c5b060acc9.png)

checkwin condition, this format just treats the input of x as a jump

so my idea for the workflow is:
1. launch the program
2. use option 2
3. send in 32 bytes of padding (found out via testing) + p64(win)
4. use option 4
5. get the flag

here is the pwntools script:
![screenshot](/img/crackmes/heap-2/af93d30d0221f331747933d1c272543d.png)

that is to test it on my local machine, now to get it to execute remotely:

![screenshot](/img/crackmes/heap-2/b21dfb075a157293fa6912e1409450cd.png)

here is me getting the flag (you can turn off the log_level of debug):

![screenshot](/img/crackmes/heap-2/8d43606e3de8efba34d17136bd282e4b.png)
