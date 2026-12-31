---
title: "vault-door-5"
date: 2026-12-18
platform: "picoCTF"
category: "rev"
difficulty: "Medium"
points: 50
arch: "Java"
format: ".java"
time: "30 min"
minutes: 30
tags: ["java", "base64", "url decode"]
class: ["Encoding & crypto"]
---
In this challenge we are given a .java file, if we inspect it in VScode, we can see this:

![screenshot](/img/crackmes/vault-door-5/b37a5d3892585bd220935ffb2b53926d.png)

the checkPassword() block has an `expected` part where it quite literally builds the password it expects to receive from the user

If we take all of those strings in exact order and go to cyberchef then paste them all into the same input field, we will see this output:

![screenshot](/img/crackmes/vault-door-5/4f545e89fcdcd6b3a85fd337606ded52.png)

the value we receive is the flag after we just put `academy{...}` around it
