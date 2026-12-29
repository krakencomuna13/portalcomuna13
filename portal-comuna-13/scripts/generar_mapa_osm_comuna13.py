import bpy
import bmesh
import json
import math
import os
import urllib.request
import urllib.parse

# Bounding box real: Estación San Javier -> 20 de Julio -> Las Independencias (Comuna 13, Medellín)
SOUTH, WEST, NORTH, EAST = 6.2528, -75.6238, 6.2595, -75.6122
LAT0, LON0 = 6.2560, -75.6180

# 1. Consultar Overpass API (OpenStreetMap)
query = f"""
[out:json][timeout:25];
(
  way["highway"~"primary|secondary|tertiary|residential|unclassified|pedestrian|footway|steps|service"]({SOUTH},{WEST},{NORTH},{EAST});
);
out body;
>;
out skel qt;
"""

url = "https://overpass-api.de/api/interpreter?data=" + urllib.parse.quote(query)
print("Descargando calles reales de OpenStreetMap (San Javier -> Las Independencias)...")
req = urllib.request.Request(url, headers={"User-Agent": "PortalComuna13-BlenderPipeline/1.0"})
with urllib.request.urlopen(req, timeout=30) as resp:
    osm = json.loads(resp.read().decode("utf-8"))

nodes = {el["id"]: (el["lat"], el["lon"]) for el in osm["elements"] if el["type"] == "node"}
ways = [el for el in osm["elements"] if el["type"] == "way" and "nodes" in el]
print(f"OK: {len(ways)} vías/senderos y {len(nodes)} nodos descargados.")

def latlon_to_local(lat, lon):
    # Escala 1:100 aprox para encajar cómodo en el diorama Three.js
    scale = 0.015
    x = (lon - LON0) * 111320 * math.cos(math.radians(LAT0)) * scale
    y = (lat - LAT0) * 110540 * scale
    # Pendiente topográfica realista de la Comuna 13 (sube hacia el occidente / Las Independencias)
    z = max(0.0, (-x + 6.5) * 0.16)
    return (x, y, z)

# 2. Limpiar escena Blender 5.3
bpy.ops.wm.read_factory_settings(use_empty=True)

def crear_material(nombre, color, metalness=0.05, roughness=0.75):
    mat = bpy.data.materials.new(name=nombre)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Metallic"].default_value = metalness
    bsdf.inputs["Roughness"].default_value = roughness
    return mat

mat_terreno = crear_material("LaderaComuna13", (0.19, 0.29, 0.20), roughness=0.92)
mat_asfalto = crear_material("AsfaltoCalle", (0.12, 0.13, 0.15), roughness=0.80)
mat_peatonal = crear_material("RutaGraffitour", (0.58, 0.42, 0.30), roughness=0.70)
mat_escaleras = crear_material("EscalerasUrbanas", (0.68, 0.72, 0.76), roughness=0.65)
mat_lote = crear_material("LoteDisponible", (0.28, 0.34, 0.30), roughness=0.88)

# 3. Crear base topográfica inclinada de la ladera
bm_t = bmesh.new()
nx, ny = 28, 20
for ix in range(nx + 1):
    for iy in range(ny + 1):
        x = -9.5 + (ix / nx) * 19.0
        y = -6.0 + (iy / ny) * 12.0
        z = max(0.0, (-x + 6.5) * 0.16) - 0.08
        bm_t.verts.new((x, y, z))
bm_t.verts.ensure_lookup_table()
for ix in range(nx):
    for iy in range(ny):
        v0 = bm_t.verts[ix * (ny + 1) + iy]
        v1 = bm_t.verts[(ix + 1) * (ny + 1) + iy]
        v2 = bm_t.verts[(ix + 1) * (ny + 1) + (iy + 1)]
        v3 = bm_t.verts[ix * (ny + 1) + (iy + 1)]
        bm_t.faces.new((v0, v1, v2, v3))

mesh_t = bpy.data.meshes.new("TerrenoComuna13")
bm_t.to_mesh(mesh_t)
bm_t.free()
obj_t = bpy.data.objects.new("TerrenoComuna13", mesh_t)
obj_t.data.materials.append(mat_terreno)
bpy.context.collection.objects.link(obj_t)

# 4. Construir cada calle/sendero real como una cinta 3D apoyada en la ladera
def crear_cinta_via(nombre, pts, ancho, mat):
    bm = bmesh.new()
    prev_l = prev_r = None
    for i in range(len(pts)):
        x, y, z = pts[i]
        if i < len(pts) - 1:
            dx = pts[i + 1][0] - x
            dy = pts[i + 1][1] - y
        else:
            dx = x - pts[i - 1][0]
            dy = y - pts[i - 1][1]
        L = math.hypot(dx, dy) or 1.0
        px, py = -dy / L * (ancho * 0.5), dx / L * (ancho * 0.5)
        vl = bm.verts.new((x + px, y + py, z))
        vr = bm.verts.new((x - px, y - py, z))
        if prev_l is not None:
            bm.faces.new((prev_l, prev_r, vr, vl))
        prev_l, prev_r = vl, vr
    mesh = bpy.data.meshes.new(nombre)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(nombre, mesh)
    obj.data.materials.append(mat)
    bpy.context.collection.objects.link(obj)

for w in ways:
    hw = w.get("tags", {}).get("highway", "")
    pts = [latlon_to_local(*nodes[nid]) for nid in w["nodes"] if nid in nodes]
    if len(pts) < 2:
        continue
    if hw in ("primary", "secondary", "tertiary"):
        crear_cinta_via(f"Via_{w['id']}", pts, 0.24, mat_asfalto)
    elif hw in ("residential", "unclassified", "service"):
        crear_cinta_via(f"Calle_{w['id']}", pts, 0.16, mat_asfalto)
    elif hw in ("steps",):
        crear_cinta_via(f"Escaleras_{w['id']}", pts, 0.12, mat_escaleras)
    else:
        crear_cinta_via(f"Graffitour_{w['id']}", pts, 0.11, mat_peatonal)

# 5. Guardar archivo editable .blend (para nivel cinematográfico en Blender) y exportar .glb
os.makedirs("public/models", exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath("public/models/ruta-sanjavier-independencias.blend"))
bpy.ops.export_scene.gltf(filepath="public/models/ruta-sanjavier-independencias.glb", export_format="GLB")
print("OK: Generados .blend y .glb en public/models/")
