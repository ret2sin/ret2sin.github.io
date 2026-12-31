---
title: "Chronohack"
date: 2026-12-16
platform: "picoCTF"
category: "rev"
difficulty: "Medium"
points: 50
arch: "python"
format: ".py"
time: "30 min"
minutes: 30
tags: ["python", "mersenne twister", "time seed", "brute force"]
class: ["Logic reversing"]
---
In this challenge we are given a `.py` file which generates tokens, if we launch it here is what we get prompted:

![screenshot](/img/crackmes/chronohack/f03dcfab9ca72439e3dbd52e812f646e.png)

If I launch the `.py` file in VScode I can see this:

![screenshot](/img/crackmes/chronohack/a137542eb7d6a388783b8baf746200cc.png)

We are given 50 tries and the length of the token has to be exactly 20

it is also called to the get_random() function, so lets take a look at that:

![screenshot](/img/crackmes/chronohack/1843af07fb8483e4a229e71bdf915733.png)

okay so this is just a RNG script that generates a random blob of letters and numbers as called, and then it returns it, but nothing is stopping us from printing that random value right before it is returned, so here is what we will do:

![screenshot](/img/crackmes/chronohack/9621a5622007233d002f5fdf31bf617d.png)

added `print(s)` right before the return, so if we execute the function now, we are literally given the token:

![screenshot](/img/crackmes/chronohack/350d95f12ec5f3ba2940e46a4ef4541b.png)

But the problem is that since this is a remote connection problem, we are not able to modify the script as we connect, so I need to pivot to another exploit:

![screenshot](/img/crackmes/chronohack/723a9caaf214c20e8c91f996ac7bca82.png)

Because `random` uses the Mersenne Twister algorithm and the seed is based on the system clock, the output is completely deterministic and predictable.

So after reading how the seed with the time operates, all we need to do is create a pwntools script that will brute force the program with a -+50ms offset and the RNG key right as we connect to the website:

```python

#!/usr/bin/env python3
from pwn import *
import random, time, sys

def gen(seed):
    random.seed(seed)
    return ''.join(random.choice("0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz") for _ in range(20))

for adjust in range(-50, 1000, 40):
    start = int(time.time() * 1000)
    s = remote(sys.argv[1], int(sys.argv[2]))

    for i in range(50):
        token = gen(start + i + adjust).encode()

        s.recvuntil(b'(or exit):')
        s.sendline(token)
        response = s.recvline()

        print(response.decode(errors='replace').strip())

        if not response.startswith(b'Sorry'):
            print(s.recvall(timeout=2).decode(errors='replace'))
            sys.exit(0)

    s.close()

print("No flag found.")
```

and if we run it with 

`python3 script.py xebec.cylabacademy.net 39820` we can brute force the flag:

![screenshot](/img/crackmes/chronohack/762aa71aa5597f9cbf3e6b3ed69d29c4.png)
