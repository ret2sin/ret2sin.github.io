---
title: "The Office"
date: 2026-12-25
platform: "picoCTF"
category: "pwn"
difficulty: "Hard"
points: 80
arch: "x86"
format: "ELF"
time: "2 hr"
minutes: 120
status: "wip"
tags: ["heap", "canary leak", "admin"]
class: ["Heap"]
---
`file the_office`
![screenshot](/img/crackmes/the-office/ea335d96cbeaf52290baedba35ebb9da.png)

`checksec the_office`
![screenshot](/img/crackmes/the-office/b6c778d3020d33ee39da894265465140.png)

here is what we get during execution of the program:
![screenshot](/img/crackmes/the-office/8a9d735577ad70310dc4d65c05e87cb4.png)

while looking at the program in ghidra, in one of the stripped functions I found that if there is a user named admin, then it will allow him to get the flag:
![screenshot](/img/crackmes/the-office/1b2cf182c5e79895bbd06af76ceffe3f.png)

but the problem is that another stripped function prevents the user from becoming an admin:
![screenshot](/img/crackmes/the-office/3126d93a860c847830347fb9a28d6b30.png)

So after messing around with the binary for a minute, I figured that if we are able to add an employee named `admin`, and then run the 4th command which is `Get access token`, then we are going to print out the flag instantly, there is no need to leak anything or jump anywhere in this program

But first we have to leak the canary via local heap exploitaion
