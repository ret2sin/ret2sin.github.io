---
title: "babygame01"
date: 2026-12-09
platform: "picoCTF"
category: "pwn"
difficulty: "Medium"
points: 50
arch: "x86-64"
format: "ELF"
time: "1 h"
minutes: 60
tags: ["out-of-bounds", "logic", "no bounds check"]
class: ["Buffer overflow"]
---

**Goal:** a terminal "game" with no bounds checking — walk the player off the map to write into memory you shouldn't reach, flipping the has-the-flag variable.

## Recon

![file](/img/crackmes/babygame01/file.png)

![checksec](/img/crackmes/babygame01/checksec.png)

Launching it drops you into the game:

![game screen](/img/crackmes/babygame01/game.png)

## Static analysis

The program has a lot of functions; the ones that mattered:

![controls](/img/crackmes/babygame01/controls.png)

The controls that stand out are `l` and `p`. `p` instantly wins the round, and `l g` changes the player avatar to the letter `g`.

![the win path](/img/crackmes/babygame01/p-win.png)

This is what runs when you press `p` or actually reach the `X` on the map.

Here's `main`:

![main](/img/crackmes/babygame01/main.png)

There's **no bounds check** — you can walk off the map and the program won't stop you.

## Exploit

Since the game wraps up one row each time you hit the edge, walking left forever eventually lands you at coordinate `0,0`. Writing `aaaa` while sitting there flipped `player has flag` from `0` to `64`:

![flag variable changed to 64](/img/crackmes/babygame01/flag-var.png)

With the flag flag set, pressing `p` to "win" prints the real flag:

![flag](/img/crackmes/babygame01/flag.png)

Because this line in `main` only checks that the variable is non-zero:

![the check in main](/img/crackmes/babygame01/main-check.png)
