# SPDX-License-Identifier: GPL-3.0-only
"""Phase Studio demo scenes. Run inside Blender with --factory-startup."""

import sys
from math import cos, pi, sin
from pathlib import Path

import bmesh
import bpy as b
import mathutils

output = Path(__file__).parent / "renders"

V = mathutils.Vector
op = b.ops
s = b.context.scene
s.render.engine = "CYCLES"
s.cycles.samples = 6
s.cycles.max_bounces = 4
s.cycles.use_denoising = True
s.render.threads_mode = "FIXED"
s.render.threads = 7
s.render.resolution_percentage = 100
s.render.image_settings.file_format = "JPEG"
s.render.image_settings.quality = 93
s.view_settings.view_transform = "AgX"
s.view_settings.look = "AgX - Medium High Contrast"


def paint(color, m=0, r=0.29):
    mat = b.data.materials.new("pigment")
    p = mat.node_tree.nodes.get("Principled BSDF").inputs
    p["Base Color"].default_value = (*color, 1)
    p["Metallic"].default_value = m
    p["Roughness"].default_value = r
    return mat


def finish(mat):
    o = b.context.object
    o.data.materials.append(mat)
    for p in o.data.polygons:
        p.use_smooth = True
    return o


def ball(pt, sz, mat):
    op.mesh.primitive_uv_sphere_add(segments=72, ring_count=48, radius=sz, location=pt)
    return finish(mat)


def box(pt, sz, mat, bevel=0.04):
    op.mesh.primitive_cube_add(size=2, location=pt)
    o = b.context.object
    o.scale = sz
    op.object.transform_apply(location=False, rotation=False, scale=True)
    o.data.materials.append(mat)
    if bevel:
        mod = o.modifiers.new("Round", "BEVEL")
        mod.width = bevel
        mod.segments = 4
        mod.harden_normals = True
    return o


def tor(pt, sz, r, mat):
    op.mesh.primitive_torus_add(
        location=pt,
        major_radius=sz,
        minor_radius=r,
        major_segments=96,
        minor_segments=20,
    )
    return finish(mat)


def aim(o, t):
    o.rotation_euler = (V(t) - o.location).to_track_quat("-Z", "Y").to_euler()


def light(loc, w, sz, col=(1, 1, 1), t=(0, 0, 0)):
    op.object.light_add(type="AREA", location=loc)
    o = b.context.object
    o.data.energy = w
    o.data.size = sz
    o.data.color = col
    aim(o, t)


def lathe(x, y, k, profile, mat):
    pts = []
    faces = []
    for i, (r, z) in enumerate(profile):
        for j in range(96):
            a = 2 * pi * j / 96
            pts.append((x + k * r * cos(a), y + k * r * sin(a), k * z))
            if i:
                l = (i - 1) * 96 + j
                h = (i - 1) * 96 + ((j + 1) % 96)
                faces.append((l, h, h + 96, l + 96))
    me = b.data.meshes.new("Clay")
    me.from_pydata(pts, [], faces)
    o = b.data.objects.new("Vessel", me)
    s.collection.objects.link(o)
    o.data.materials.append(mat)
    for p in me.polygons:
        p.use_smooth = True
    m = o.modifiers.new("Smooth", "SUBSURF")
    m.levels = 2
    m.render_levels = 2


def render(file, w, h, loc, t, lens):
    s.render.resolution_x = w
    s.render.resolution_y = h
    cam.location = loc
    cam.data.lens = lens
    aim(cam, t)
    target = output / (file + ".jpg")
    target.parent.mkdir(parents=True, exist_ok=True)
    s.render.filepath = str(target)
    op.render.render(write_still=True)


def scene(name):
    global cam
    op.object.select_all(action="SELECT")
    op.object.delete()
    s.world.color = (0.08, 0.08, 0.08)
    s.world.node_tree.nodes.get("Background").inputs[0].default_value = (
        0.11,
        0.12,
        0.15,
        1,
    )
    op.object.camera_add()
    s.camera = cam = b.context.object
    orange = paint((1, 0.083, 0.002), 0.44, 0.27)
    black = paint((0.014, 0.016, 0.018), 0.65, 0.21)
    chrome = paint((0.68, 0.74, 0.78), 1, 0.135)
    ink = paint((0.002, 0.028, 0.36), 0.12, 0.16)
    sand = paint((0.65, 0.47, 0.30), 0, 0.8)
    ivory = paint((0.88, 0.8, 0.67), 0, 0.48)
    if name == "coil":
        for j in range(144):
            a = 2 * pi * j / 144
            o = tor(
                (1.42 * cos(a), 1.42 * sin(a), 0.38 * sin(3 * a)),
                0.65 + 0.14 * cos(a * 3),
                0.062,
                orange if j % 48 < 40 else black,
            )
            o.rotation_euler = (pi / 2 + 0.24 * cos(a * 3), 0, a)
        box((0, 0, -1.34), (30, 30, 0.08), paint((0.019, 0.009, 0.006), 0.26, 0.48))
        light((0, 4, 3), 1400, 4, (1, 0.35, 0.12))
        light((-3, -3, 5), 1050, 2.4)
        light((4, -1, 1), 660, 1.9, (1, 0.4, 0.15))

        def view(a):
            return (
                (6 * sin(a), -6 * cos(a), 3.7 + 0.85 * sin(3 * a)),
                (0.08, 0, 0),
                43,
            )
    elif name == "tide":
        jade = paint((0.015, 0.19, 0.15), 0.17, 0.23)
        for i in range(-13, 14):
            box((i * 0.55, 0, -1.36), (0.271, 18, 0.18), jade, 0.095)
        for j in range(6):
            o = tor((0, 0, 0.65), 0.9 + 0.29 * j, 0.066, chrome if j % 2 == 0 else jade)
            o.rotation_euler = (0.96, 0.21 + j * 0.28, 0.14 + j * 0.2)
        ball((0, 0, 0.65), 0.68, chrome)
        ball((-1.5, -1.32, -0.71), 0.47, ivory)
        ball((1.4, -1.75, -0.53), 0.65, chrome)
        light((-3, 2, 6), 1400, 4)
        light((3, 4, 3), 900, 2, (0.26, 1, 0.85))
        light((1, -6, 2), 480, 4, (0.62, 0.73, 1))

        def view(a):
            return ((6 * sin(a), -6 * cos(a), 5.5 + 0.95 * cos(a * 2)), (0, 0, 0.4), 39)
    elif name == "kiln":
        box((0, 0, -0.08), (50, 50, 0.08), sand)
        box((0, 4, 4), (20, 0.08, 4), sand)
        shape = [
            (0, 0),
            (0.62, 0),
            (0.68, 0.05),
            (0.78, 0.28),
            (0.9, 0.84),
            (0.8, 1.22),
            (0.47, 1.43),
            (0.35, 1.49),
            (0.35, 2.23),
            (0.37, 2.25),
            (0.3, 2.25),
            (0.29, 2.22),
            (0.29, 1.6),
            (0.6, 0.81),
            (0, 0.2),
        ]
        lathe(-0.7, 0.45, 1.6, shape, ink)
        lathe(1.11, -0.19, 1.03, shape, ivory)
        lathe(-0.64, -1.54, 0.53, shape, orange)
        light((-5, -3, 6), 1850, 1.3)
        light((4, 1, 5), 570, 3)

        def view(a):
            return (
                (6 * sin(a * 0.32 - 0.9), -8.3 * cos(a * 0.32 - 0.9), 3.35),
                (0, 0, 1.68),
                33,
            )
    else:
        peach = paint((0.63, 0.18, 0.095), 0, 0.72)
        box((0, 0, -0.1), (60, 60, 0.1), sand)
        for j in range(11):
            y = 2 * j
            for x in [-2, 2]:
                box((x, y, 2), (0.55, 0.28, 2), peach, 0.018)
            op.mesh.primitive_torus_add(
                major_radius=2,
                minor_radius=0.55,
                major_segments=96,
                minor_segments=24,
                location=(0, y, 4),
                rotation=(pi / 2, 0, 0),
            )
            o = finish(peach)
            bm = bmesh.new()
            bm.from_mesh(o.data)
            bmesh.ops.delete(
                bm, geom=[v for v in bm.verts if v.co.y < -0.001], context="VERTS"
            )
            bm.to_mesh(o.data)
            bm.free()
        ball((0.3, 4, 1), 1, ink)
        light((5, 1, 10), 4400, 2)
        light((-3, 7, 10), 3200, 5)
        op.object.light_add(type="SUN")
        b.context.object.data.energy = 3
        b.context.object.rotation_euler = (0.21, 0.83, 0.44)

        def view(a):
            return (
                (1.85 * sin(a), -4.1 + 0.65 * cos(a), 1.82 + 0.85 * sin(a * 2)),
                (0, 5, 2.24),
                21,
            )

    return view


for name in ["coil", "kiln", "tide", "arc"]:
    f = scene(name)
    if "--motion" not in sys.argv and "--stills" not in sys.argv:
        render(name, 640, 360, *f(0.31))
        continue
    if "--stills" in sys.argv:
        s.cycles.samples = 13
        for i, a in enumerate([0.31, 1.1, 2.7, 3.8, 5.5, 1.75, 3.25, 4.61, 5.91]):
            loc, t, l = f(a)
            if i > 0:
                l *= [1, 1.28, 1.64, 0.88, 1.9, 1.06, 2.4, 1.45, 1.27][i]
            w, h = (
                (1600, 900) if not i else (1120, 1400) if i in (5, 8) else (1280, 800)
            )
            render("still/" + name + str(i), w, h, loc, t, l)
    elif "--motion" in sys.argv and name in ["coil", "tide"]:
        for i in range(120):
            render(f"{name}/{i:03d}", 960, 540, *f(0.31 + i * 2 * pi / 120))
