---
title: "Hidden Cipher 2"
date: 2026-12-16
platform: "picoCTF"
category: "rev"
difficulty: "Medium"
points: 50
arch: "x86-64"
format: "ELF"
time: "30 min"
minutes: 30
tags: ["ghidra", "multiply encoding", "math"]
class: ["Encoding & crypto", "Logic reversing"]
---
In this challenge we are given a .zip file which contains the `hiddencipher2` file and the `flag.txt` for testing

`file hiddencipher2`
![screenshot](/img/crackmes/hidden-cipher-2/617e20f0d23c4f63318489db74ddb558.png)

here is what the output of the program is like:
![screenshot](/img/crackmes/hidden-cipher-2/05d86f38d792ae33855999998033f7e7.png)

and here is what the `main()` looks like in ghidra:
![screenshot](/img/crackmes/hidden-cipher-2/9cd20448cc4e865cd5ac748a90e72480.png)

here I renamed all the variables for ease of reading:
![screenshot](/img/crackmes/hidden-cipher-2/896fc6323a86b70692f4b4ab93ce3213.png)

the most interesting function is the encode_flag(), which seems to modify the outputted flag bytes to us that have been affected by the answer of the `generate_math_question()` function, and for example here:
![screenshot](/img/crackmes/hidden-cipher-2/f3fcf889dcf1c1ca3766fbd0ed37798a.png)

we can see how the first 3 outputs, follow the format of:

+0, +2, +0

and those numbers already reminded me too much of:

a, c, a

which is `aca` -> `academy{...}` flag format that I recognize

So specifically for this output:

![screenshot](/img/crackmes/hidden-cipher-2/342383c603335afbf16c1a559c24a0b2.png)

so, that means that I can assume there is a specific way we can decrypt the flag manually via understanding how the encoding works, and indeed we can. 

I renamed every value in `decode_flag()` function to understand it better and here is what it ended up looking like:

![screenshot](/img/crackmes/hidden-cipher-2/dd3768dd15d3045ef1e0f25b6a0a05c6.png)

but the most important line is this one:

![screenshot](/img/crackmes/hidden-cipher-2/37f9284e8dfdf10cb7e49ad0962b2a8f.png)

what this does, is every outputted encrypted byte, is multiplied by the correct answer to the previous math equation that we need to answer correctly.

So testing my theory, I took the first three numbers, and I divided them by 3, because previously in this instance of the program my answer was 3.

291 / 3 = 97 == 'a'
297 / 3 = 99 == 'c'
and so on...

this already follows the format of the flag, so let's take the full variable:

`291, 297, 291, 300, 303, 327, 363, 369, 306, 291, 321, 303, 285, 306, 324, 291, 309, 375`

and divide each value by 3

`97, 99, 97, 100, 101, 109, 121, 123, 102, 97, 107, 101, 95, 102, 108, 97, 103, 125`

and that is how I get the flag on my local machine:

![screenshot](/img/crackmes/hidden-cipher-2/a726c4fed3a8f8401bdb6c4f0e60ec60.png)

But now to do it via the netcat connection we follow the same workflow:

1.
![screenshot](/img/crackmes/hidden-cipher-2/24a37d23abf99ef71fcd6c4981f2be31.png)

2. `1649, 1683, 1649, 1700, 1717, 1853, 2057, 2091, 1853, 884, 1972, 1768, 1615, 1666, 867, 1768, 833, 1870, 1700, 1615, 1683, 833, 1904, 1768, 867, 1938, 1615, 1700, 952, 850, 833, 952, 952, 918, 1734, 2125` and divide all by 17
3. we get `97, 99, 97, 100, 101, 109, 121, 123, 109, 52, 116, 104, 95, 98, 51, 104, 49, 110, 100, 95, 99, 49, 112, 104, 51, 114, 95, 100, 56, 50, 49, 56, 56, 54, 102, 125`
4. 
![screenshot](/img/crackmes/hidden-cipher-2/dbee4c4e5a18b27eded1bb907b27ef70.png)
