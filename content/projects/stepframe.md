---
title: "stepframe"
date: 2026-12-27
summary: "see what C and Python do to memory"
description: "A free and open source visualiser that shows what every line of C or Python does to memory."
showMeta: false
comments: false
---

See what every line of C or Python does to memory. Paste a program, run it, and step forwards and backwards while the stack, heap and pointers are drawn beside the code.

- The C side is its own interpreter, with the memory layout of 64-bit Linux. It shows overflows, use after free and double free as they happen, down to an overwritten return address.
- Everything runs in the browser. There is no server, and your code is not sent anywhere.

[Try it](https://ret2sin.dev/stepframe/) · [Source](https://github.com/ret2sin/stepframe) · [Why I made it](/posts/stepframe/)

{{< img src="/img/projects/stepframe.png" title="stepframe" alt="Stepframe stopped inside a C program that builds a linked list, with arrows from the stack to the heap" >}}
