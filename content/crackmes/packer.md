---
title: "packer"
date: 2026-12-16
platform: "picoCTF"
category: "rev"
difficulty: "Medium"
points: 30
arch: "x86-64"
format: "ELF"
time: "30 min"
minutes: 30
tags: ["upx", "unpack", "hardcoded flag"]
class: ["Anti-debug & packing", "Encoding & crypto"]
---
`file out`
![screenshot](/img/crackmes/packer/9c30c77ff9ce7c292883007a254e0023.png)

`checksec out`
![screenshot](/img/crackmes/packer/84e1cf836fbe3e741e1527888d60cd1b.png)

`diec out`
![screenshot](/img/crackmes/packer/c791adf8a4cfabfd326efa8df1bab86f.png)

If we launch the program, this is a simple password checker:
![screenshot](/img/crackmes/packer/65bf6f4e072eecbc59dd971b81c5fcca.png)

Also, mmediately we can see that this file was packed with UPX, lets run the command `upx -d out` to unpack this file:
![screenshot](/img/crackmes/packer/9393cb2be55288a3bbd9dcdf1311fec2.png)

we have now unpacked this file so we can take it into ghidra:

instantly as I went to the main() function, I saw that the flag is hardcoded into the program:
![screenshot](/img/crackmes/packer/b64f1a183560cc6ea247a2969a51e8bf.png)

the value beginning with `616361...` literally stands for `aca...`, and since i recognize the flag format as `academy{...}`, I immediately realized that this was a hard coded flag value.

Copying it and taking it over to cyberchef, picking the `From Hex` recipe, we can see the following output:

![screenshot](/img/crackmes/packer/deeff1faa196f2e4cc67f2fa282b44c8.png)
