---
title: "hijacking"
date: 2026-12-12
platform: "picoCTF"
category: "rev"
difficulty: "Medium"
points: 40
arch: "python"
format: "SSH"
time: "30 min"
minutes: 30
tags: ["privesc", "sudo", "python hijack"]
class: ["Strings & patching"]
---
this challenge was purely hosted on a ssh connection so I could not scp the files over

first we load into a directory so by default I try `ls`
![screenshot](/img/crackmes/hijacking/139528306a570ec3c0f1131a2fc7189a.png)

okay love that, `ls -la` maybe?

![screenshot](/img/crackmes/hijacking/536234bb924b80801619c7d4ef443aba.png)

okay thats a bit more interesting, if we launch the server.py script we get this

![screenshot](/img/crackmes/hijacking/135efe4b348da4182a295b239f2927a2.png)

reading through the source of that file 

![screenshot](/img/crackmes/hijacking/7596673fb4954dcc46cf48189037019c.png)

I can see that it is base64 encoded

here is the output cyberchef gave us of the base64 encoded string we received

`['18.155.75.12']`

wait I dont know if this is intended in the room but back from my old pentesting days, I used to be a huge privesc guy, so let's just try that for fun real quick lol

my workflow on a box would usually be 
1. sudo -l 
![screenshot](/img/crackmes/hijacking/4a0744f97a2e3f6cd2d741929c0bbd34.png)

okay so if we can run that script with sudo priveleges, why not just put a privesc script inside of that python script?

I am going to assume that the flag is hiding in the root directory as flag.txt (probably an expected guess)

2. go into the .server.py with vi, `vi .server.py`
3. press i to go into interactive mode, type in this line `os.system("cat /root/.flag.txt")`
4. press `esc` and then `:wq!` to force overwrite a read-only file as it says
5. execute the root privileged command EXACTLY as we are given it in sudo -l
6. get the flag

![screenshot](/img/crackmes/hijacking/67b375d63c2e3c04dbf71944d331d299.png)
