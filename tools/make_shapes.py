# Regenerates static/models/puzzle.glb and rose.glb:  python3 tools/make_shapes.py static/models
"""Original low-poly 3D models for the spinning-logo slot: a puzzle piece and a rose."""
import json, math, struct, sys
from pathlib import Path
import numpy as np

OUT = Path(sys.argv[1])

def lin(h):                                    # "#rrggbb" -> linear RGBA
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c] + [1.0]

class GLB:
    def __init__(s):
        s.bin = bytearray(); s.j = {"asset": {"version": "2.0", "generator": "ret2sin"}, "buffers": [], "bufferViews": [],
            "accessors": [], "meshes": [], "nodes": [], "materials": [], "scenes": [{"nodes": []}], "scene": 0}
    def view(s, data, target):
        while len(s.bin) % 4: s.bin.append(0)
        s.j["bufferViews"].append({"buffer": 0, "byteOffset": len(s.bin), "byteLength": len(data), "target": target})
        s.bin += data; return len(s.j["bufferViews"]) - 1
    def acc(s, arr, ctype, typ, target, mm=False):
        a = {"bufferView": s.view(arr.tobytes(), target), "componentType": ctype, "count": len(arr), "type": typ}
        if mm: a["min"] = arr.min(0).tolist(); a["max"] = arr.max(0).tolist()
        s.j["accessors"].append(a); return len(s.j["accessors"]) - 1
    def mat(s, color, metal=.15, rough=.55):
        s.j["materials"].append({"pbrMetallicRoughness": {"baseColorFactor": lin(color), "metallicFactor": metal, "roughnessFactor": rough}})
        return len(s.j["materials"]) - 1
    def mesh(s, tris, m):                      # tris: list of (a,b,c) points; flat shaded
        pos, nrm = [], []
        for a, b, c in tris:
            a, b, c = map(np.asarray, (a, b, c)); n = np.cross(b - a, c - a); l = np.linalg.norm(n)
            if l < 1e-12: continue
            n = n / l; pos += [a, b, c]; nrm += [n, n, n]
        for start in range(0, len(pos), 60000):    # uint16 index limit
            P = np.asarray(pos[start:start + 60000], "<f4"); N = np.asarray(nrm[start:start + 60000], "<f4")
            I = np.arange(len(P), dtype="<u2")
            s.j["meshes"].append({"primitives": [{"attributes": {"POSITION": s.acc(P, 5126, "VEC3", 34962, True),
                "NORMAL": s.acc(N, 5126, "VEC3", 34962)}, "indices": s.acc(I, 5123, "SCALAR", 34963), "material": m, "mode": 4}]})
            s.j["nodes"].append({"mesh": len(s.j["meshes"]) - 1}); s.j["scenes"][0]["nodes"].append(len(s.j["nodes"]) - 1)
    def save(s, path):
        while len(s.bin) % 4: s.bin.append(0)
        s.j["buffers"] = [{"byteLength": len(s.bin)}]
        js = json.dumps(s.j, separators=(",", ":")).encode(); js += b" " * (-len(js) % 4)
        Path(path).write_bytes(struct.pack("<III", 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(s.bin))
            + struct.pack("<II", len(js), 0x4E4F534A) + js + struct.pack("<II", len(s.bin), 0x004E4942) + bytes(s.bin))

def two_sided(tris, off=0.004):                # duplicate each triangle facing the other way, nudged back
    out = []
    for a, b, c in tris:
        a, b, c = map(np.asarray, (a, b, c)); n = np.cross(b - a, c - a); l = np.linalg.norm(n)
        if l < 1e-12: continue
        d = -n / l * off; out += [(a, b, c), (a + d, c + d, b + d)]
    return out

# ------------------------------------------------------------ puzzle piece
def edge(p0, p1, kind):                        # one side of the piece; kind +1 tab out, -1 blank in, 0 flat
    p0, p1 = np.asarray(p0, float), np.asarray(p1, float); d = p1 - p0; L = np.linalg.norm(d); t = d / L
    out_n = np.array([t[1], -t[0]])            # outward normal for a counter-clockwise outline
    pts = [p0]
    if kind == 0: return pts
    r = .18 * L; neck = .10 * L; mid = p0 + d / 2
    pts += [mid - t * neck]
    cx = mid + out_n * kind * (r * .9)
    v0 = (mid - t * neck) - cx; v1 = (mid + t * neck) - cx
    a0 = math.atan2(v0[1], v0[0]); a1 = math.atan2(v1[1], v1[0])
    # two ways round the circle: keep the one whose middle lies away from the edge (the bulge)
    s_pos = (a1 - a0) % (2 * math.pi); s_neg = s_pos - 2 * math.pi
    def far(sw):
        am = a0 + sw / 2; p = cx + r * np.array([math.cos(am), math.sin(am)])
        return np.dot(p - mid, out_n * kind)
    sweep = s_pos if far(s_pos) > far(s_neg) else s_neg
    steps = 22
    for k in range(1, steps):
        a = a0 + sweep * k / steps; pts.append(cx + r * np.array([math.cos(a), math.sin(a)]))
    pts.append(mid + t * neck)
    return pts

def outline():
    c = [(-1, -1), (1, -1), (1, 1), (-1, 1)]
    kinds = [-1, 1, 1, -1]                     # bottom blank, right tab, top tab, left blank
    pts = []
    for i in range(4): pts += edge(c[i], c[(i + 1) % 4], kinds[i])
    return [np.asarray(p, float) for p in pts]

def area(poly): return sum(poly[i][0] * poly[i - 1][1] - poly[i - 1][0] * poly[i][1] for i in range(len(poly))) / -2

def earclip(poly):
    idx = list(range(len(poly))); tris = []
    if area(poly) < 0: idx.reverse()
    def cross(o, a, b): return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
    def inside(p, a, b, c): return cross(a, b, p) >= 0 and cross(b, c, p) >= 0 and cross(c, a, p) >= 0
    guard = 0
    while len(idx) > 3 and guard < 100000:
        guard += 1
        for k in range(len(idx)):
            i0, i1, i2 = idx[k - 1], idx[k], idx[(k + 1) % len(idx)]
            a, b, c = poly[i0], poly[i1], poly[i2]
            if cross(a, b, c) <= 1e-12: continue
            if any(inside(poly[j], a, b, c) for j in idx if j not in (i0, i1, i2)): continue
            tris.append((i0, i1, i2)); idx.pop(k); break
        else: break
    if len(idx) == 3: tris.append(tuple(idx))
    return tris

poly = outline()
# smooth corners: drop near-duplicate points
clean = [poly[0]]
for p in poly[1:]:
    if np.linalg.norm(p - clean[-1]) > 1e-4: clean.append(p)
poly = clean
def _col(a, b, c): return abs((b[0]-a[0])*(c[1]-a[1]) - (b[1]-a[1])*(c[0]-a[0])) < 1e-9
changed = True
while changed:
    changed = False
    for i in range(len(poly)):
        if _col(poly[i - 1], poly[i], poly[(i + 1) % len(poly)]):
            poly.pop(i); changed = True; break
ccw = area(poly) > 0
T = .16
cap = earclip(poly)
tris_face, tris_side = [], []
for i0, i1, i2 in cap:
    a, b, c = poly[i0], poly[i1], poly[i2]
    tris_face.append(([*a, T], [*b, T], [*c, T]))
    tris_face.append(([*a, -T], [*c, -T], [*b, -T]))
for i in range(len(poly)):
    a, b = poly[i], poly[(i + 1) % len(poly)]
    if not ccw: a, b = b, a
    q = [[*a, T], [*b, T], [*b, -T], [*a, -T]]
    tris_side += [(q[0], q[3], q[2]), (q[0], q[2], q[1])]
# bevel look: slightly smaller inset face plate on both sides
inset = []
for i0, i1, i2 in cap:
    a, b, c = (poly[i] * .9 for i in (i0, i1, i2))
    inset.append(([*a, T + .025], [*b, T + .025], [*c, T + .025]))
    inset.append(([*a, -T - .025], [*c, -T - .025], [*b, -T - .025]))
g = GLB()
g.mesh(tris_side, g.mat("#1a1a1a", .3, .5))
g.mesh(tris_face, g.mat("#5c0f12", .25, .45))
g.mesh(inset, g.mat("#b80f1a", .2, .4))
g.save(OUT / "puzzle.glb")

# ------------------------------------------------------------ rose
def petal(center_ang, height, radius, width, lift, cup, curl, seg_u=6, seg_v=5):
    pts = {}
    for i in range(seg_u + 1):
        u = i / seg_u - .5                       # across the petal
        for j in range(seg_v + 1):
            v = j / seg_v                        # base -> tip
            w = width * (0.55 + 0.45 * math.sin(math.pi * min(1, 0.2 + 0.9 * v)))
            ang = center_ang + u * w
            r = radius * (.55 + .45 * v) + cup * (u * u) * v
            r += curl * v ** 3                   # tip curls outward
            y = lift + height * v - .35 * height * (u * u) * v * v
            pts[i, j] = np.array([r * math.cos(ang), y, r * math.sin(ang)])
    tris = []
    for i in range(seg_u):
        for j in range(seg_v):
            a, b, c, d = pts[i, j], pts[i + 1, j], pts[i + 1, j + 1], pts[i, j + 1]
            tris += [(a, c, b), (a, d, c)]
    return two_sided(tris)

bloom = {"#8f161b": [], "#d81f2a": [], "#ff6b6b": []}
layers = [  # (count, height, radius, width, lift, cup, curl, colour, phase)
    (3, .50, .14, 2.3, .45, .06, .00, "#ff6b6b", 0.0),
    (4, .56, .26, 2.0, .36, .10, .03, "#ff6b6b", .7),
    (5, .60, .40, 1.75, .26, .14, .07, "#d81f2a", .2),
    (6, .58, .56, 1.5, .16, .18, .14, "#d81f2a", .9),
    (7, .50, .72, 1.3, .06, .20, .22, "#8f161b", .4),
]
for n, h, r, w, lift, cup, curl, col, ph in layers:
    for k in range(n):
        bloom[col] += petal(2 * math.pi * k / n + ph, h, r, w, lift, cup, curl)
# closed bud cone in the very middle
bud = []
for k in range(8):
    a0, a1 = 2 * math.pi * k / 8, 2 * math.pi * (k + 1) / 8
    base = lambda a: np.array([.12 * math.cos(a), .42, .12 * math.sin(a)])
    bud.append((base(a0), np.array([0, .9, 0]), base(a1)))
bloom["#ff6b6b"] += bud
# stem
stem = []
def ring(y, rad, xoff): return [np.array([xoff + rad * math.cos(2 * math.pi * k / 7), y, rad * math.sin(2 * math.pi * k / 7)]) for k in range(7)]
prev = ring(.15, .055, 0)
for s in range(1, 5):
    y = .15 - s * .26; cur = ring(y, .055, .06 * math.sin(s * .9))
    for k in range(7):
        a, b, c, d = prev[k], prev[(k + 1) % 7], cur[(k + 1) % 7], cur[k]
        stem += [(a, b, c), (a, c, d)]
    prev = cur
# thorns
for y, side in ((-.3, 1), (-.7, -1)):
    base = np.array([.06 * math.sin(((.15 - y) / .26) * .9), y, 0])
    tip = base + np.array([.22 * side, .12, .05])
    q = [base + np.array([0, .05, .04]), base + np.array([0, -.05, .04]), base + np.array([0, 0, -.05])]
    stem += [(q[0], q[1], tip), (q[1], q[2], tip), (q[2], q[0], tip)]
# leaves
leaves = []
for y, side, rot in ((-.5, 1, .3),):
    root = np.array([.06 * math.sin(((.15 - y) / .26) * .9), y, 0])
    pts = []
    for j in range(7):
        v = j / 6; L = .55 * v; W = .16 * math.sin(math.pi * v)
        mid = root + np.array([side * L, .18 * v - .1 * v * v, rot * L])
        pts.append((mid + np.array([0, W * .5, W]), mid, mid + np.array([0, W * .5, -W])))
    for j in range(6):
        for s in (0, 1):
            a, b, c, d = pts[j][s], pts[j][s + 1], pts[j + 1][s + 1], pts[j + 1][s]
            leaves += [(a, b, c), (a, c, d)]
    leaves = leaves
g = GLB()
for col, tris in bloom.items(): g.mesh(tris, g.mat(col, .05, .45))
g.mesh(stem, g.mat("#1c1c1c", .05, .7))
g.mesh(two_sided(leaves), g.mat("#2a2a2a", .05, .6))
g.save(OUT / "rose.glb")
print("ok", (OUT / "puzzle.glb").stat().st_size, (OUT / "rose.glb").stat().st_size)
