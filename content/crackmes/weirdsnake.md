---
title: "weirdSnake"
date: 2026-12-16
platform: "picoCTF"
category: "rev"
difficulty: "Medium"
points: 50
arch: "python"
format: "text"
time: "30 min"
minutes: 30
tags: ["python bytecode", "xor", "disassembly"]
class: ["Encoding & crypto", "Logic reversing"]
---
We are given an ASCII file that has a bunch of python opcodes, there is no other way to go about solving this but to manually decode it:

![screenshot](/img/crackmes/weirdsnake/6f3df7f304c2cefe4619535154247766.png)

I stripped everything that wasnt either `LOAD_CONST` or `STORE_NAME`, and now we can rebuild the key to the big list on the top which is our flag, but XORed by the key that we need to rebuild once again

Basically how the BINARY_OP works, is it adds the two most recent values in the order they were loaded: `first_loaded + second_loaded`. So far each line:

- If the constant is loaded first, it's a prepend.
- If `key_str` is loaded first, it's an append.

```
  2          10 LOAD_CONST               1 ('J')
             12 STORE_NAME               1 (key_str)
  3          14 LOAD_CONST               2 ('_')
             16 LOAD_NAME                1 (key_str)
             18 BINARY_OP                0 (+)
             22 STORE_NAME               1 (key_str)
  4          24 LOAD_NAME                1 (key_str)
             26 LOAD_CONST               3 ('o')
             28 BINARY_OP                0 (+)
             32 STORE_NAME               1 (key_str)
  5          34 LOAD_NAME                1 (key_str)
             36 LOAD_CONST               4 ('3')
             38 BINARY_OP                0 (+)
             42 STORE_NAME               1 (key_str)
  6          44 LOAD_CONST               5 ('t')
             46 LOAD_NAME                1 (key_str)
             48 BINARY_OP                0 (+)
             52 STORE_NAME               1 (key_str)
```
So, number coded it is:
2 -> `key_str = J` -> J
3 -> Constant first, so prepend -> `key_str = "_" + key_str` -> _J
4 -> `key_str + "0"` -> _Jo
5 -> `key_str + "3"` -> _Jo3
6 -> `"t" + key_str` -> t_Jo3

`t_Jo3` is the key that we will use to XOR the given values at the top of the file with:

```python
data = [21, 60, 43, 11, 86, 25, 38, 49, 33, 3, 0, 0, 57, 32, 108, 23, 48, 4, 9, 70, 7, 110, 36, 8, 108, 7, 49, 10, 4, 86, 43, 111, 47, 11, 5, 68, 103, 115, 91, 78]
key = "t_Jo3"
print("".join(chr(b ^ ord(key[i % len(key)])) for i, b in enumerate(data)))
```

and executing that gives us the flag:

![screenshot](/img/crackmes/weirdsnake/36927c7400b56e5d6c013b227c174bde.png)
