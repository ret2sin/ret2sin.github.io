---
title: "flag leak"
date: 2026-12-07
platform: "picoCTF"
category: "pwn"
difficulty: "Medium"
points: 50
arch: "x86"
format: "ELF"
time: "30 min"
minutes: 30
tags: ["format string", "leak", "stack leak", "bruteforce"]
class: ["Format string"]
---
`file some`
![screenshot](/img/crackmes/flag-leak/40eee10a4a97e0bb3c2d1da394af95af.png)

`checksec some`
![screenshot](/img/crackmes/flag-leak/4af69ca839eb09188c6783e681fa833e.png)

opened the file in ghidra, saw that main() calls vuln()

vuln():

![screenshot](/img/crackmes/flag-leak/ba45c5021ed850ec6dc24f327edf7263.png)

I can instantly see that this is a format string vulnerability due to the printf not having safe measures embedded

should be `printf("%s", user_input);` but instead just `printf(user_input)`

so if we launch the program, we will get this

*for reference the function addresses we are looking for are:
0x080492f7 - main()
0x080491f6 - readflag()

![screenshot](/img/crackmes/flag-leak/3953661a9319a57a793cef7b42a2d79c.png)

`%llx,%llx,%llx,%llx,%llx,%llx,%llx,%llx`

![screenshot](/img/crackmes/flag-leak/1edcc10d68c4ce69d531824531ce21c8.png)

by sending a specific amount of `%p`'s I was able to make the program print the flag that was on the stack

if we look in ghidra, we can spot the vulnerability directly and the fact that the flag is stored as a local variable confirms that it is stored on the stack

![screenshot](/img/crackmes/flag-leak/3cb7e229039b934b6631c1bf5e54b92e.png)

problem is that we don't know where exactly it is on the stack

so what we really have to do is find the return address, and from there we will be able to find the local_4c stored on the stack

but instead of manually inspecting the stack, we can just brute force it, since we know that the flag format is `academy{}` and the flagsize is 64, as inferred from source code
![screenshot](/img/crackmes/flag-leak/1c1ac34f34e18a8dc2dd6dfa29e35a75.png)

we can just use the following pwntools script to get the flag:
![screenshot](/img/crackmes/flag-leak/df5faebdf9e8c4aa3149a5cc5409f870.png)

here it is in use:
![screenshot](/img/crackmes/flag-leak/2aa9ae02efce10dbc4ba570c29a5c5ff.png)
