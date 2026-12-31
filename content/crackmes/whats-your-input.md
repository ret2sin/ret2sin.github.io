---
title: "What's your input?"
date: 2026-12-10
platform: "picoCTF"
category: "rev"
difficulty: "Medium"
points: 40
arch: "python"
format: ".py"
time: "30 min"
minutes: 30
tags: ["python2", "eval", "input"]
class: ["Logic reversing"]
---
this is a python script so we just have to analyze how it works


![screenshot](/img/crackmes/whats-your-input/a4141d3e606f31e2a7503298c97a2ec0.png)

ok so we just have to match the hard coded values to get the flag, except cities because that one is ranodomly chosen from a list of cities that we are not given

so after typing in `2018` in the program, i typed in `cities` and got this

![screenshot](/img/crackmes/whats-your-input/b4b3bd73279287376465759d455771b0.png)

So i spent a long time trying to write the brute forcer but then I realized, if I just printed out cities like that, what is stopping me from printing the the city itself

![screenshot](/img/crackmes/whats-your-input/53091b73bcc2062d315961d01fa6fc0a.png)

the reason this happens is because python2's input() isn't like python3's. It does eval(raw_input()), it takes your text and runs it as python code in the program's own scope.

so when you type in city, what happens is eval("city") looks up that variable and returns its value. So res becomes the exact same object as city, and res == city is true.
