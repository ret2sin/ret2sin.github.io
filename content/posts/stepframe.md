---
title: "All code visualisers suck, so I made my own"
date: 2026-12-27
summary: "watch memory break"
description: "Why I built Stepframe, a free and open source visualiser that shows what C and Python do to memory."
---

## Code visualiser

A code visualiser executes your code and shows the state of memory. It is particularly good for exploring pointers – and the most popular is called [Python Tutor](https://pythontutor.com). It is free to use and has helped many (including me). Yet, oftentimes when dealing with big arrays, or any complicated code, the website fails to perform well and quite literally breaks to the point where it is unusable, so I had to do something about it, and I made Stepframe.

## For well-behaved programs

I work on exploiting binaries and so am interested in programs which misbehave.

As a result I created [Stepframe](https://ret2sin.dev/stepframe/) – which supports both C and Python. The source code is also on [GitHub](https://github.com/ret2sin/stepframe).

## What frustrated me

From Python Tutor’s [list of non-supported features](https://docs.google.com/document/d/13_Bc-l2FKMgwPx4dZb0sv7eMfYMHhRVgBRShha8kgbU/) (as at December 2026):

- Programs which take too long to execute are not supported – for example, those taking over 100 steps.
- On encountering the first memory problem, C halts and displays a Valgrind error message before stopping.
- Some buffer overflows occur without any indication – writing beyond the end of a stack-allocated array alters adjacent variables without warning.
- Further, your program is sent to a remote server where it is stored and may be examined for analysis.

Again, all of this is suitable for introductory teaching. However, for analysing memory problems, it is precisely the third point which I want to examine.

## Destroying a return address

One of the examples in Stepframe is as follows:

```c
int check(const char *password) {
    int admin = 0;
    char buffer[8];
    strcpy(buffer, password);     // copies everything, however long
    if (strcmp(buffer, "s3cret") == 0)
        admin = 1;
    return admin;
}
```

Give 11 characters and further characters overwrite the ‘admin’ variable. Although the password is incorrect, ‘admin’ is no longer zero.

With 36 characters the copy continues – over ‘admin’, then a ‘password’ pointer and saved rbp value – and finally overwrites the return address for check():

{{< img src="/img/projects/stepframe-overflow.png" title="check(), just after strcpy" alt="Stepframe showing the saved rbp and return address of check() overwritten with 0x41 bytes" >}}

When check() attempts to return, Stepframe explains to you what has occurred.

```text
Segmentation fault. check() overwrote its own return address with
0x4141414141414141, then tried to return to it.
```

Every pwn newbie has read about this. Here you can retrace and re-examine the process.

## How it works

Rather than using gcc, C programs are executed using a special interpreter developed for this project. It includes its own pre-processor and parser and emulates the memory layout of a 64-bit Linux system – allowing it to continue executing and provide information regarding any erroneous memory writes (rather than simply halting).

Python uses real CPython, compiled to WebAssembly using [Pyodide](https://pyodide.org).

Both capture all steps (up to 50,000) and so allow you to retrace.

## Executing other people’s code

Share links contain full programs and so when you open them you execute someone else’s code. Furthermore, Python in the browser can interact with JavaScript – and this does present issues.

Programs are executed in a ‘web worker’ separate from the main web page. Prior to executing any Python program, the web worker disables access to functions such as fetch, XMLHttpRequest, WebSocket and indexedDB – along with any other functions on a list which provide access to both the internet and the website’s data. Should the browser prevent disabling of any of these functions, Stepframe will not execute programs.

Please let me know if you discover a method to bypass this.

## Where my tool falls down

My tool is not based on gcc and successfully executes 1,435 out of 1,660 test programs provided by GCC in its ‘gcc.c-torture/execute’ directory. Of the remaining programs, 181 make use of features not supported by my tool and 44 fail.

No threads, signals, sockets or in-line assembler are supported for C.

Neither C++ nor Java are supported – although both are supported by Python Tutor.

Only the standard Python library is available – so no numpy. The initial load also takes around 15MB.
