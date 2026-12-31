---
title: "Fresh Java"
date: 2026-12-16
platform: "picoCTF"
category: "rev"
difficulty: "Medium"
points: 50
arch: "Java"
format: ".java"
time: "30 min"
minutes: 30
tags: ["java", "class decompile", "byte reconstruction"]
class: ["Strings & patching", "Logic reversing"]
---
So once we download this file, it is a .class file which is a file compiled containing java bytecode

So in order to read it I just used an online java decompiler to take a quick look at the source code, the decompiler i used is at the link:

`https://www.javadecompilers.com/`

after that, I was presented with the program, in which there was a hardcoded password, byte by byte. 

![screenshot](/img/crackmes/fresh-java/3613d735810ededd2129b4a9a2bbe5fa.png)

this is just one snipped, but this goes on until 34 bytes, which the final checker actually checks whether or not the final provided password is the length of 34, and if it's not, then you won't get past that check

after writing this simple 3 line script, if I run it, I will get the flag:
![screenshot](/img/crackmes/fresh-java/90ebbbb0d6c2a89bee66f02ca21df503.png)

here it is:
![screenshot](/img/crackmes/fresh-java/86441be82efae1f32a9fabf0c39b51cf.png)
