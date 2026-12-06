---
title: "Why I don't use Kali for pwn"
date: 2026-12-06
summary: "the Ubuntu VM I actually pwn in"
description: "How I set up a dedicated Ubuntu VM for reverse engineering and binary exploitation, and why."
---

With my commitment to reverse engineering and exploitation, I wanted a machine dedicated to this. To prevent my main machine becoming messy, I created a VM for CTFs. Here is how this is set up, how I utilise it and what I learnt.

## Thoughtfully select an OS

Whilst it might be natural to automatically gravitate towards Kali for security related tasks, I decided to use a plain Ubuntu 24.04 LTS desktop. This was for two key reasons:

- I know my key software (pwntools and pwndbg) works well on current LTS Ubuntu versions, so there is no concern for OS compatibility.
- The vast majority of CTFs are developed and hosted on Ubuntu, so I align my OS with that of the remote system. This keeps my environment close to the remote and cuts down a whole category of "works locally, fails on remote" issues. When the exact libc matters, I match it with pwninit or the challenge's own Docker image (below).

Sometimes the widely favoured choice is not the best.

## Always use a VM, never raw hardware

As CTF binaries are untrusted, it would be foolish to run these on my main machine. Alongside providing a secure environment for execution, a VM permits me to easily reset my system back to a pristine condition.

I used VMware Workstation Pro – which is now free for home use – and allocated ample hardware resources to it from my host machine. Again, secure execution is key and the other considerations are all about ease of use.

## Software I use

My setup is logically segmented.

**Static analysis**

- **Ghidra** – my principal disassembler and decompiler.
- **Detect It Easy** – I run this on every binary to determine what compiler was used. This then informs my next step.
- **ILSpy** – for .NET files.
- **pyinstxtractor and pycdc** – for extracting and decompiling Python.

Attempting to analyse a managed binary using a native disassembler is largely pointless.

**Dynamic analysis and exploitation**

- **gdb and pwndbg** – my full debug toolset. Whilst it is possible to use LLDB, I intentionally do not, as the gdb toolset is the norm for CTFs and also for the kernel debug work I am progressing towards.
- **pwntools** – for exploit coding.
- **ROPgadget and ropper** – for gadget discovery.
- **one_gadget** – for single-hop shells into libc.
- **seccomp-tools** – to analyse syscall filtering.
- **pwninit** – patches CTF binaries to load the challenge's own libc and loader.
- **Docker** – CTFs often include their own environment, and this remains the most accurate way of emulating the remote system.

## My analysis process

Whilst there is variation in the complexity of CTF binaries, I adhere to a uniform process:

1. Use `file` to ascertain the type of file, then run it to see what input and output it expects.
2. Run Detect It Easy to ascertain the compiler.
3. Run `strings`, which surprisingly often shows a prompt, a format string or even the solution.
4. Analyse it in Ghidra to understand the functionality.
5. Use pwndbg to watch the data when the logic is too complex to follow statically.

Whilst it is common to turn to a debugger first, most of the analysis is carried out without one.

## Analysing obfuscation

Irrespective of the binary, the process is always:

- Read the disassembly to determine how the data has been obfuscated.
- Construct the inverse operation. XOR undoes itself, addition is undone by subtraction, and a rotation is undone by rotating the other way.
- Pass the obfuscated data through this de-obfuscating function.

Whilst identifying the obfuscation method is key, the de-obfuscating code is invariably just one or two lines.

## Segregate software

- pwntools is installed in its own Python virtual environment.
- Other software is stored in its own folder, separate from my CTF analysis area.

This maintains organisation and prevents different software having conflicting dependencies. Structuring my setup methodically from the outset avoids future confusion.

## Allow debugging from the outset

Several of my tools need the system to let one process debug another. I intentionally loosened this rule (`kernel.yama.ptrace_scope`), but solely within my VM. This lets pwntools attach a debugger unhindered. It is worth configuring early so that if my exploit code unexpectedly fails to attach a debugger mid-CTF, I already know why.

## My streamlined setup

I stripped my desktop right back:

- A dark desktop with a blue highlight. No dock and no desktop icons.
- A centrally placed terminal, with the file browser being a rare exception.
- Graphics acceleration confirmed as enabled, background processes turned off and the file indexer stopped.

This is as much a speed optimisation as an aesthetic preference. With so few elements in play, I can work efficiently. People are more likely to use software that they enjoy.

## Create an initial snapshot

Probably the most beneficial practice is to take a snapshot of the system once it is set up and confirmed to be working. Each time I compete in a CTF or my system starts getting messy, I return to this pristine version. It acts as my "undo" button, so I can freely test and even break my system, knowing I can easily get back to a clean state.

## Future outlook

My setup is both dependable and re-creatable. Crucially, it has been intentionally designed to suit my working methods. As I progress, especially into kernel analysis, it will undoubtedly develop further. However, the foundation is solidly established.
