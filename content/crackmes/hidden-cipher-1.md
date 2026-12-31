---
title: "Hidden Cipher 1"
date: 2026-12-16
platform: "picoCTF"
category: "rev"
difficulty: "Medium"
points: 50
arch: "x86-64"
format: "ELF"
time: "30 min"
minutes: 30
tags: ["upx", "xor", "ghidra"]
class: ["Anti-debug & packing", "Encoding & crypto"]
---
This challenge we are given a .zip file which contains the `flag.txt` and the `hiddencipher` elf executable, if we launch the elf executable we get this:

![screenshot](/img/crackmes/hidden-cipher-1/f29929f4d6af17407764231c8ab12f39.png)

at first I assumed this could be a simple Base encryption, so I tried it in every cyberchef recipe combination, but to no avail

So now, I think its just a `xor`'ed value, so let's boot up ghidra and see what this program is about.

Right as I was about to put it into ghidra, I did `strings -n 5 hiddencipher` and saw the header that said that this file is packed with a upx packer, so before we put it into ghidra, lets just do `upx -d hiddencipher` which will unpack the application

So now after unpacking the application and analyzing it in ghidra, I found this:

![screenshot](/img/crackmes/hidden-cipher-1/ea2e05c6861d2844b8654dc0c8fd2952.png)

the main function calls a `get_secret()` function which is called and has the key to the `xor`'ed encrypted flag that we receive, just as i predicted

![screenshot](/img/crackmes/hidden-cipher-1/eb525d8bc0103e95abf8b1fda835cb15.png)

here is the get_secret function that manually builds the key byte by byte, the key from these bytes is: 

`0x53 0x33 0x43 0x72 0x33 0x74 0` -> `S3Cr3t`, and the 0 is the null terminator

so if we just run this simple python script with the key that we just found:

![screenshot](/img/crackmes/hidden-cipher-1/c673ad2081f40ab6f3cc5ca1fc91e118.png)

we get a very clean output of:

![screenshot](/img/crackmes/hidden-cipher-1/27f275141d0ec56906b292b47a64467d.png)

but that fake is flag because I just ran it on my local machine, now if we run it on the netcat connection here is what we get:

![screenshot](/img/crackmes/hidden-cipher-1/4b07df623d292c28bcf44a0af9aef09d.png)

so that is the actual encoded value of the flag, if we just put that value instead of the one we got on our local system this is the output:

![screenshot](/img/crackmes/hidden-cipher-1/6279c001ac9e95f3b3036af41f03d319.png)
