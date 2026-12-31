---
title: "Quantum Scrambler"
date: 2026-12-17
platform: "picoCTF"
category: "rev"
difficulty: "Medium"
points: 50
arch: "python"
format: ".py"
time: "30 min"
minutes: 30
tags: ["python", "custom encoding", "nested list"]
class: ["Encoding & crypto", "Logic reversing"]
---
In this challenge we are given a file that is said to have a custom encoder, all we have is a `.py` file

If we launch the program, we see this:
![screenshot](/img/crackmes/quantum-scrambler/a1d6793884dbfdb87de46c25f5ab02ca.png)

I also created a testing flag within my environment because without it the program would not launch, the `flag.txt` contains the contents of `academy{fake_flag}`

So, opening this script in VSCode, I see this:
![screenshot](/img/crackmes/quantum-scrambler/155ceadbc3e0a3c36ba0a21f9df69d5e.png)

Let's focus on the `scramble()` function:

![screenshot](/img/crackmes/quantum-scrambler/285803dc00ee665f605c40cb19cabffb.png)

So basically this is a very simple script that scrambles the input of the `flag.txt` file, we just need to print out the first and last of the scrambled list that we are given

After messing around with the script, I managed to write a reversing script that cancels out the scrambling that the program does:

```python
import ast

def decode(x):
    if isinstance(x, str):
        return chr(int(x, 16))
    return ''.join(decode(i) for i in x)

print(decode(ast.literal_eval(open("flag.txt").read())))
```

so let's launch the netcat and pipe it into a file called flag.txt
`nc chatelaine.cylabacademy.net 30543 > flag.txt`

and then we run the script on that flag.txt and we get

![screenshot](/img/crackmes/quantum-scrambler/0e7b7d56ec7dbbfd7ebd7faa525797fb.png)
