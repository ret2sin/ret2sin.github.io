---
title: "buffer overflow 2"
date: 2026-12-11
platform: "picoCTF"
category: "pwn"
difficulty: "Hard"
points: 30
arch: "x86"
format: "ELF"
time: "1 hr"
minutes: 60
tags: ["buffer overflow", "ret2win", "function arguments"]
class: ["Buffer overflow"]
---
`file vuln`
![screenshot](/img/crackmes/buffer-overflow-2/52353b7da086bc09bdfeab5c491a4d08.png)

`checksec vuln`
![screenshot](/img/crackmes/buffer-overflow-2/96d0127b87430522ef05ab6660ef94ce.png)

this is the program running
![screenshot](/img/crackmes/buffer-overflow-2/0d75cd3494a0a4f297fbb836f47f7c79.png)

all that this program does is echo our input

we have a win() function:
![screenshot](/img/crackmes/buffer-overflow-2/e5aaafa397a6aa462d272c6144ab7adf.png)

the crash offset is:
![screenshot](/img/crackmes/buffer-overflow-2/363b6ef1e35c014197d8736b00311d4b.png)

here is the pwntools script:
![screenshot](/img/crackmes/buffer-overflow-2/1882a77fc0225f2f608ebe4418c78c8d.png)

but that is the incomplete script, because the win() function requires 2 arguments to be passed into it, it will only print out the flag if we pass the required 2 arguments

![screenshot](/img/crackmes/buffer-overflow-2/155bffb89c760ddcb7aefc3cf543833e.png)

the problem is, after getting into the win() function, we don't know the addresses of where those two arguments have to go, so lets find the `cmp` instructions manually

![screenshot](/img/crackmes/buffer-overflow-2/4e34b35fcceb63932b1f042640429b56.png)

found the `cmp` after doing `disas win`

workflow from here:
1.
![screenshot](/img/crackmes/buffer-overflow-2/d952301c870386e18ce51f426ca472f3.png)
2.`b *win+114`
3.`c`
4.
![screenshot](/img/crackmes/buffer-overflow-2/a2bff7e78a6fb7c9b9dbf1bbb5a79e50.png)

0x61616162 is `aaab`, yet we will still use `cyclic -l 0x61616162`

5.
![screenshot](/img/crackmes/buffer-overflow-2/eae4dcb25b1b35d0ddc02ae5d9ce9ebb.png)

that means the first argument is at offset 4

6. update the payload
![screenshot](/img/crackmes/buffer-overflow-2/4f766d92ad91c45a4e5c743c1b18802a.png)


7. launch the script again
8. `b *win+123`
9. `c`
10.

11. `cyclic -l 0x61616161`
12.
![screenshot](/img/crackmes/buffer-overflow-2/1dfd48c51fb4ae3d345c6a57b1a832cf.png)

ok so this means that right after we overwrite the first argument, we begin overwriting the second

here is what the script now looks like

the script earlier required us to make a testing flag on our system in which i just put the words `TESTING_FLAG_LOCAL_SYSTEM`

![screenshot](/img/crackmes/buffer-overflow-2/ea1308a20767fbf5aa4c9d190f50bb53.png)

here is what we got after the final payload send

so the final payload with the nc connection looks like this

![screenshot](/img/crackmes/buffer-overflow-2/8ad3d71a86bb5e9e2a45e9d3c83c71c2.png)

and here is the flag:

![screenshot](/img/crackmes/buffer-overflow-2/1894cd074b4cb55cd393a442f42de364.png)
