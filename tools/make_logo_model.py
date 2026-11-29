#!/usr/bin/env python3
# Turns a logo image (PNG or JPG) into a spinning 3D model for the "personal" links box.
# No installs needed — plain Python 3.
#
#   python3 tools/make_logo_model.py my-logo.png                     # black coin, red rim, logo on both sides
#   python3 tools/make_logo_model.py my-logo.png --shape flat        # just the logo, cut out, spinning in the air
#   python3 tools/make_logo_model.py my-logo.png --face "#ffffff" --rim "#000000" --scale 1.3
#
# Output: static/models/<name>.glb, plus the lines to paste into hugo.toml.
# Transparent PNGs look best (the transparent parts get cut out). Keep it under ~1024x1024.

import argparse                                     # command-line options
import json                                         # the glTF header is JSON
import math                                         # cos/sin for the round coin
import struct                                       # pack numbers into binary
from pathlib import Path                            # file paths that work on any OS

def image_info(data):                               # figure out mime type + width/height without any library
    if data[:8] == b"\x89PNG\r\n\x1a\n":            # PNG signature
        w, h = struct.unpack(">II", data[16:24])    # width/height live in the IHDR chunk
        return "image/png", w, h                    # done
    if data[:2] == b"\xff\xd8":                     # JPEG signature
        i = 2                                       # walk the JPEG markers
        while i < len(data):                        # until we find the frame header
            if data[i] != 0xFF:                     # every marker starts with 0xFF
                i += 1                              # skip garbage
                continue                            # keep scanning
            marker = data[i + 1]                    # which marker this is
            if marker in (0xC0, 0xC1, 0xC2, 0xC3, 0xC5, 0xC6, 0xC7, 0xC9, 0xCA, 0xCB, 0xCD, 0xCE, 0xCF):  # a "start of frame"
                h, w = struct.unpack(">HH", data[i + 5:i + 9])  # height then width
                return "image/jpeg", w, h           # done
            i += 2 + struct.unpack(">H", data[i + 2:i + 4])[0]  # jump over this segment
    raise SystemExit("only .png and .jpg/.jpeg images are supported")  # anything else: stop

def hex_color(s):                                   # "#b80f1a" -> linear RGBA floats glTF expects
    s = s.lstrip("#")                               # drop the '#'
    if len(s) != 6:                                 # must be RRGGBB
        raise SystemExit(f"bad color {s!r}, use #RRGGBB")  # explain and stop
    srgb = [int(s[i:i + 2], 16) / 255 for i in (0, 2, 4)]  # 0..255 -> 0..1
    lin = [c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in srgb]  # sRGB -> linear light
    return lin + [1.0]                              # add alpha

class GLB:                                          # tiny glTF 2.0 binary writer
    def __init__(self):                             # start empty
        self.bin = bytearray()                      # all vertex/index/image bytes go here
        self.j = {"asset": {"version": "2.0", "generator": "make_logo_model.py"},  # required header
                  "buffers": [], "bufferViews": [], "accessors": [], "meshes": [], "nodes": [],
                  "materials": [], "textures": [], "images": [],
                  "samplers": [{"magFilter": 9728, "minFilter": 9728, "wrapS": 33071, "wrapT": 33071}],  # crisp pixels, no tiling
                  "scenes": [{"nodes": []}], "scene": 0}  # one scene

    def view(self, data, target=None):              # append raw bytes, return a bufferView index
        while len(self.bin) % 4:                    # glTF wants 4-byte alignment
            self.bin.append(0)                      # pad
        v = {"buffer": 0, "byteOffset": len(self.bin), "byteLength": len(data)}  # where the bytes sit
        if target:                                  # vertex or index data
            v["target"] = target                    # tell the loader which
        self.bin += data                            # store
        self.j["bufferViews"].append(v)             # register
        return len(self.j["bufferViews"]) - 1       # its index

    def floats(self, rows, kind, minmax=False):     # list of tuples -> float accessor
        flat = [c for r in rows for c in r]         # flatten
        a = {"bufferView": self.view(struct.pack(f"<{len(flat)}f", *flat), 34962),  # float32 vertex data
             "componentType": 5126, "count": len(rows), "type": kind}  # FLOAT, how many, VEC2/VEC3
        if minmax:                                  # POSITION needs bounds
            a["min"] = [min(r[i] for r in rows) for i in range(len(rows[0]))]  # smallest per axis
            a["max"] = [max(r[i] for r in rows) for i in range(len(rows[0]))]  # largest per axis
        self.j["accessors"].append(a)               # register
        return len(self.j["accessors"]) - 1         # its index

    def indices(self, tris):                        # list of triangles -> uint16 index accessor
        flat = [i for t in tris for i in t]         # flatten
        self.j["accessors"].append({"bufferView": self.view(struct.pack(f"<{len(flat)}H", *flat), 34963),  # uint16 indices
                                    "componentType": 5123, "count": len(flat), "type": "SCALAR"})
        return len(self.j["accessors"]) - 1         # its index

    def material(self, color=None, image=None, mime=None, mask=False):  # solid color or textured material
        pbr = {"metallicFactor": 0.0, "roughnessFactor": 0.6}  # matte look
        if color:                                   # solid color
            pbr["baseColorFactor"] = color          # set it
        if image:                                   # textured
            self.j["images"].append({"mimeType": mime, "bufferView": self.view(image)})  # embed the file as-is
            self.j["textures"].append({"sampler": 0, "source": len(self.j["images"]) - 1})  # link image + sampler
            pbr["baseColorTexture"] = {"index": len(self.j["textures"]) - 1}  # use it
        m = {"pbrMetallicRoughness": pbr}           # wrap
        if mask:                                    # transparent pixels get cut out
            m["alphaMode"], m["alphaCutoff"] = "MASK", 0.5  # the renderer supports MASK (not BLEND)
        self.j["materials"].append(m)               # register
        return len(self.j["materials"]) - 1         # its index

    def mesh(self, pos, nrm, tris, mat, uv=None):   # add one mesh to the scene
        attrs = {"POSITION": self.floats(pos, "VEC3", True), "NORMAL": self.floats(nrm, "VEC3")}  # required attributes
        if uv:                                      # texture coordinates
            attrs["TEXCOORD_0"] = self.floats(uv, "VEC2")  # add them
        self.j["meshes"].append({"primitives": [{"attributes": attrs, "indices": self.indices(tris), "material": mat, "mode": 4}]})  # triangles
        self.j["nodes"].append({"mesh": len(self.j["meshes"]) - 1})  # a node that shows it
        self.j["scenes"][0]["nodes"].append(len(self.j["nodes"]) - 1)  # put it in the scene

    def save(self, path):                           # write the .glb file
        while len(self.bin) % 4:                    # final padding
            self.bin.append(0)                      # pad
        self.j["buffers"] = [{"byteLength": len(self.bin)}]  # one buffer
        js = json.dumps(self.j, separators=(",", ":")).encode()  # compact JSON
        js += b" " * (-len(js) % 4)                 # pad JSON with spaces
        total = 12 + 8 + len(js) + 8 + len(self.bin)  # header + 2 chunk headers + chunks
        out = struct.pack("<III", 0x46546C67, 2, total)  # "glTF", version 2, total size
        out += struct.pack("<II", len(js), 0x4E4F534A) + js  # JSON chunk
        out += struct.pack("<II", len(self.bin), 0x004E4942) + bytes(self.bin)  # BIN chunk
        Path(path).write_bytes(out)                 # write

def logo_quads(g, mat, w, h, z):                    # logo on the front (+z) and mirrored-correct on the back (-z)
    x, y = w / 2, h / 2                             # half sizes
    front = [(-x, -y, z), (x, -y, z), (x, y, z), (-x, y, z)]  # corners, counter-clockwise from +z
    g.mesh(front, [(0, 0, 1)] * 4, [(0, 1, 2), (0, 2, 3)], mat, [(0, 1), (1, 1), (1, 0), (0, 0)])  # faces the viewer
    back = [(-x, -y, -z), (x, -y, -z), (x, y, -z), (-x, y, -z)]  # same corners on the other side
    g.mesh(back, [(0, 0, -1)] * 4, [(0, 2, 1), (0, 3, 2)], mat, [(1, 1), (0, 1), (0, 0), (1, 0)])  # flipped so it reads right from behind

def main():                                         # entry point
    ap = argparse.ArgumentParser(description="logo image -> spinning .glb model")  # options
    ap.add_argument("image", help="your logo, .png (transparent is best) or .jpg")  # required input
    ap.add_argument("--shape", choices=["coin", "flat"], default="coin", help="coin = logo on a coin, flat = logo cutout only")
    ap.add_argument("--name", help="output file name (default: image name)")  # e.g. --name ctf-team
    ap.add_argument("--face", default="#050505", help="coin face color (default black)")  # coin only
    ap.add_argument("--rim", default="#b80f1a", help="coin edge color (default red)")  # coin only
    ap.add_argument("--scale", type=float, default=1.0, help="logo size on the coin; ~1.35 fills it (round logos)")  # coin only
    a = ap.parse_args()                             # read them

    src = Path(a.image)                             # input file
    data = src.read_bytes()                         # load it
    mime, w, h = image_info(data)                   # what is it
    if max(w, h) > 2048:                            # huge textures slow the page down
        print(f"warning: {w}x{h} is big — 512 to 1024 px is plenty")  # nudge
    aspect = w / h                                  # wide or tall
    g = GLB()                                       # new model
    logo = g.material(image=data, mime=mime, mask=(mime == "image/png"))  # PNG -> transparent parts cut out

    if a.shape == "flat":                           # logo floating in the air
        lw, lh = (2.0, 2.0 / aspect) if aspect >= 1 else (2.0 * aspect, 2.0)  # longest side = 2 units
        logo_quads(g, logo, lw, lh, 0.004)          # two thin sides
    else:                                           # logo on a coin
        R, T, N = 1.0, 0.09, 36                     # radius, half-thickness, edge segments
        ang = [2 * math.pi * i / N for i in range(N)]  # angles around the edge
        face = g.material(color=hex_color(a.face))  # coin face color
        rim = g.material(color=hex_color(a.rim))    # coin edge color
        for z, nz in ((T, 1), (-T, -1)):            # front and back discs
            pos = [(0, 0, z)] + [(R * math.cos(t), R * math.sin(t), z) for t in ang]  # center + ring
            tris = [(0, i + 1, (i + 1) % N + 1) if nz > 0 else (0, (i + 1) % N + 1, i + 1) for i in range(N)]  # fan, facing outward
            g.mesh(pos, [(0, 0, nz)] * len(pos), tris, face)  # add the disc
        pos, nrm, tris = [], [], []                 # the edge band
        for i in range(N):                          # one flat panel per segment (low-poly look)
            t0, t1 = ang[i], ang[(i + 1) % N]       # panel's two angles
            n = (math.cos((t0 + t1) / 2), math.sin((t0 + t1) / 2), 0)  # panel faces outward
            b = len(pos)                            # first vertex of this panel
            pos += [(R * math.cos(t0), R * math.sin(t0), T), (R * math.cos(t1), R * math.sin(t1), T),
                    (R * math.cos(t1), R * math.sin(t1), -T), (R * math.cos(t0), R * math.sin(t0), -T)]  # 4 corners
            nrm += [n] * 4                          # same normal for all 4
            tris += [(b, b + 2, b + 1), (b, b + 3, b + 2)]  # two triangles
        g.mesh(pos, nrm, tris, rim)                 # add the edge
        d = 2 * R * 0.9 * a.scale                   # logo diagonal (keeps it inside the rim at scale 1)
        lw, lh = d * aspect / math.hypot(aspect, 1), d / math.hypot(aspect, 1)  # fit the diagonal
        logo_quads(g, logo, lw, lh, T + 0.01)       # sit just above each face

    name = a.name or src.stem                       # output name
    out_dir = Path(__file__).resolve().parent.parent / "static" / "models"  # <project>/static/models
    out_dir.mkdir(parents=True, exist_ok=True)      # make sure it exists
    out = out_dir / f"{name}.glb"                   # final path
    g.save(out)                                     # write it
    print(f"wrote {out} ({out.stat().st_size // 1024} KB)\n")  # confirm
    print("Paste into hugo.toml (replace the existing [[params.models]] blocks to show only this one):\n")  # next step
    print(f'  [[params.models]]\n    id = "{name}"\n    name = "{name} logo"\n    file = "/models/{name}.glb"')  # the snippet

if __name__ == "__main__":                          # only when run directly
    main()                                          # go
