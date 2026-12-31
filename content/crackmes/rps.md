---
title: "RPS"
date: 2026-12-11
platform: "picoCTF"
category: "rev"
difficulty: "Medium"
points: 40
arch: "x86-64"
format: "ELF"
time: "30 min"
minutes: 30
tags: ["logic", "substring match", "input parsing"]
class: ["Logic reversing"]
---
for this challenge we were only given the source code and a remote connection

what this program does is count our consecutive wins, and if we win 5 or more times in a row then it will just give us the flag

so at first I thought this was some kind of overflow perhaps or something along the lines of sending too much input to the point where we can overwrite the win counter and just set it to some huge number

after many tries I could not get it to work, on a few occasions I managed to change the robots choosing of a either `rock, paper, scissors` but it didnt help much because I could only change his output after my input, so I'd lose regardless

now if we try to win 5 times in a row that would just take too long, and writing a brute forcer surely does not seem like the right way to go about this

now, here in the source code I can see that our input is taken into 100 byte buffer
![screenshot](/img/crackmes/rps/5ea28b563a6933124d2164b98f92f14f.png)

so that already makes me wonder why is the input so big if we are only inputting such short single words

and also it scans our ENTIRE input, it does not normalise or sanitize it at all either

![screenshot](/img/crackmes/rps/f17e2e7b242c2cb017479c96ce43897f.png)

so at first I genuinely didn't know what to do because there are no easily spottable textbook vulnerabilities within this code, but then I thought, what if I just input `rockpaperscissors` into my input since it just checks against the robots output

turns out that was the win condition, I just pasted that 5 times in a row and ended up getting the flag


![screenshot](/img/crackmes/rps/d5cf83772a4dc81ba15c479f143dbfc7.png)
