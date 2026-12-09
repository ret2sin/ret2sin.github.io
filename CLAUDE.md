# ret2sin.dev — notes for Claude

Hugo site, deployed to GitHub Pages by `.github/workflows/deploy.yml` on every push to `main`.

## Crackme writeups (`content/crackmes/`)

Every crackme gets a `class:` in its front matter: 1–2 broad classes from `data/crackme_classes.yaml`.
The crackmes page's filter dropdown and the labels on each row and writeup page are built from it.

```yaml
category: "pwn"                  # memory corruption needed = pwn, pure logic/reversing = rev
class: ["Buffer overflow"]       # broad class, from data/crackme_classes.yaml
tags: ["ret2win", "stack overflow"]   # specifics go here, not in class
```

When syncing new writeups (e.g. from limbo):
- Read the writeup and pick the class from what the solve actually did, not from the title.
- If it fits an existing class, use it. Classes already listed but not yet used (Format string, ROP,
  Anti-debug & packing) appear in the dropdown automatically once a writeup uses them.
- If it's genuinely a new kind of challenge, add one new broad class to the right group (`pwn:` or `rev:`)
  in `data/crackme_classes.yaml`, then use it. Keep the list short: generalize, don't add near-duplicates.
- Mention the class you picked when reporting back, so the owner can correct it.

## Commits
- No `Co-Authored-By` line.
