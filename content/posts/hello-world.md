---
title: "Hello, World"
date: 2026-11-01T19:30:00-06:00
description: "First post — and a cheat sheet for everything a post can do on this site."
---

First post. This one doubles as a reference: everything below is something you can do in a post.
Open `content/posts/hello-world.md` next to the rendered page to see the Markdown behind each piece.

### Headings get copy links

Hover any `##`/`###` heading — a `#` appears; clicking it copies a direct link to that section.

### Code blocks

Put the language after the three backticks. `c`, `python`, `bash` and `asm` get extra highlighting.

```c
#include <stdio.h>                     // printf lives here
#include <string.h>                    // strcmp lives here

int main(int argc, char **argv) {      // argv[1] is the password guess
    if (argc < 2) return 1;            // no guess, no dice
    if (strcmp(argv[1], "hunter2") == 0)   // compare guess to the secret
        puts("access granted");        // matched
    else
        puts("nope");                  // didn't match
    return 0;                          // exit cleanly
}
```

```bash
gcc -O0 -g crackme.c -o crackme      # build with debug symbols
./crackme hunter2                    # run it
```

### Images become windows

An image on its own line gets the minimizable window frame. The text in `[...]` is the window title.

![First look at the challenge](/img/hello-world/sample.png)

Need it floated left or right of text? Use the shortcode instead:
`{{</* img src="/img/hello-world/sample.png" title="Side window" side="right" */>}}`

### Everything else is normal Markdown

- `inline code`, **bold**, *italic*, [external links](https://pwn.college) (they get a marker automatically)
- tables, lists, block quotes, horizontal rules

| tool  | use                     |
|-------|-------------------------|
| gdb   | dynamic analysis        |
| Ghidra| static analysis         |

> Delete this post (or set `draft: true` in the front matter) once you've written a real one.
