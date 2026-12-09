---
title: "Transformation"
date: 2026-12-06
platform: "picoCTF"
category: "rev"
difficulty: "Easy"
points: 20
arch: "text"
format: "text"
time: "20 min"
minutes: 20
tags: ["encoding", "unicode", "bit packing"]
technique: ["Encoding reversal"]
---

**Goal:** a reverse-engineering challenge with no binary. You get the encoder and an encoded file, and have to undo it.

## The encoder

```python
''.join([chr((ord(flag[i]) << 8) + ord(flag[i + 1])) for i in range(0, len(flag), 2)])  # pack every 2 flag chars into 1 unicode char
```

Broken down:

```python
for i in range(0, len(flag), 2):    # i = 0, 2, 4, ... two characters per loop
    hi = ord(flag[i])               # ord() turns a char into its number, e.g. 'p' -> 0x70
    lo = ord(flag[i + 1])           # the next char, e.g. 'i' -> 0x69
    packed = (hi << 8) + lo         # shift hi into the upper byte: 0x70 -> 0x7000, add lo -> 0x7069
    out += chr(packed)              # chr() turns it back into a char: 0x7069 -> a single CJK glyph
```

The encoded file is a wall of Chinese-looking characters. Each one is a 16-bit number holding two ASCII bytes:

```
'a' = 0x61      'c' = 0x63
0x61 << 8 = 0x6100,  + 0x63 = 0x6163   # one glyph = 'a','c'
```

The first characters spell out `a c a d e m y {`, so the flag format checks out.

## Solve

Just split each 16-bit char back into its two bytes:

```python
enc = open('enc').read()            # the encoded file
flag = ''                           # decoded output
for c in enc:                       # every character
    n = ord(c)                      # its 16-bit value
    flag += chr(n >> 8)             # upper byte -> first char
    flag += chr(n & 0xFF)           # lower byte -> second char
print(flag)                         # the flag
```

Prints `academy{16_bits_inst34d_of_8_...}`.
