---
title: "The Add/On Trap"
date: 2026-12-16
platform: "picoCTF"
category: "rev"
difficulty: "Medium"
points: 50
arch: "extension"
format: ".xpi"
time: "30 min"
minutes: 30
tags: ["xpi", "fernet", "base64"]
class: ["Encoding & crypto"]
---
In this challenge we are given a `.xpi` file, an XPI file is a compressed installation package used to add features, themes or extensions to mozilla apps like firefox, thunderbird or seamonkey.

In reality its just a .zip file that holds code, images and setup instructions.

So we can literally open this like a .zip file

I converted it to .zip online to be able to open it and inspect the file locally

after going through some files, I found a file called `main.js` in the `/background` directory of the .zip

It had hardcoded values of the webhook and the key:
![screenshot](/img/crackmes/addon-trap/8bdfd2102d67f1d29ac37a3aeb263ea6.png)

after trying to base64 decode the key, this is what I got:

![screenshot](/img/crackmes/addon-trap/8eac6fd353ea0ef2b6b6252a801c024f.png)

that is unfortunately not the flag 

BUT, if we just go back to the line that I got the fake flag from, we can see another very long value that looks like it could be the flag:
![screenshot](/img/crackmes/addon-trap/550e6685c77217127b32f2a83fe6baf1.png)

so now I thought, what can I decrypt with a 32 url-safe base64-encoded byte string.

and then from the previous challenges I rememebered, a fernet token/ciphertext is something that follows THAT exact format, because the key has to be 32 bytes

so I went to a fernet decoder online, with the following inputs:
![screenshot](/img/crackmes/addon-trap/c6c2edbab968a868f283fe60b05a48f0.png)

and successfully got the flag:
![screenshot](/img/crackmes/addon-trap/1fac5b51da8f0d70a0cebb727aadd052.png)
