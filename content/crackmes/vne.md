---
title: "VNE"
date: 2026-12-13
platform: "picoCTF"
category: "rev"
difficulty: "Medium"
points: 50
arch: "bash"
format: "SSH"
time: "30 min"
minutes: 30
tags: ["privesc", "env injection", "command injection"]
class: ["Strings & patching"]
---
we are not given any files for this challenge, only a ssh connection.

here is what i see after ssh'ing into the environment:
![screenshot](/img/crackmes/vne/bf19d8a8ffc81effe0811dfbd317d274.png)

if we try to run the bin with `./bin` it says this:
![screenshot](/img/crackmes/vne/3ee34ad12d47ad533c5e79db52d47a18.png)

okay so lets just set the SECRET_DIR env to /root

![screenshot](/img/crackmes/vne/c7c33cb251e36e371c693a9d573f497e.png)

okay we can see that we have the flag in the root directory, lets just do a work-around and read the flag.txt with a simple trick of setting our SECRET_DIR to this

`SECRET_DIR="/tmp; cat /root/flag.txt"`

now if we run `./bin`, we can get the flag

![screenshot](/img/crackmes/vne/9aa8c4c30c0f5dd5b2a50b5af5b699fe.png)
