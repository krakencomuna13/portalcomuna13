import bpy
import math
import sys
import os

# Leer ruta de salida desde -- --output
argv = sys.argv
out_path = "public/models/escaleras.glb"
if "--output" in argv:
    out_path = argv[argv.index("--output") + 1]
os.makedirs(os.path.dirname(out_path), exist_ok=True)

# Limpiar escena inicial
bpy.ops.wm.read_factory_settings(use_empty=True)

def crear_material(nombre, color, metalness=0.2, roughness=0.45, alpha=1.0):
    mat = bpy.data.materials.new(name=nombre)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Metallic"].default_value = metalness
    bsdf.inputs["Roughness"].default_value = roughness
    if alpha < 1.0:
        bsdf.inputs["Alpha"].default_value = alpha
        mat.blend_method = 'BLEND' if hasattr(mat, 'blend_method') else 'HASHED'
    return mat

mat_acero = crear_material("AceroGrafito", (0.12, 0.16, 0.23), metalness=0.85, roughness=0.32)
mat_cubierta = crear_material("CubiertaNaranja", (0.92, 0.35, 0.05), metalness=0.1, roughness=0.22, alpha=0.84)
mat_escalon = crear_material("EscalonGris", (0.28, 0.33, 0.41), metalness=0.6, roughness=0.5)
mat_borde = crear_material("BordeSeguridad", (0.96, 0.72, 0.1), metalness=0.1, roughness=0.4)

def crear_caja(nombre, loc, dim, rot=(0, 0, 0), mat=None):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = nombre
    obj.scale = dim
    if mat:
        obj.data.materials.append(mat)
    return obj

# 1. Rampa base inclinada y peldaños
inclinacion = 0.41
for i in range(16):
    t = (i / 15.0) - 0.5
    y = t * 1.9
    z = 0.35 + (t + 0.5) * 0.78
    crear_caja(f"Escalon_{i}", (0, y, z), (0.86, 0.11, 0.045), mat=mat_escalon)
    crear_caja(f"Borde_{i}", (0, y - 0.045, z + 0.024), (0.86, 0.015, 0.01), mat=mat_borde)

# 2. Vigas laterales inclinadas
for side_x in (-0.45, 0.45):
    crear_caja(f"VigaLat_{side_x}", (side_x, 0, 0.72), (0.05, 2.08, 0.12), rot=(inclinacion, 0, 0), mat=mat_acero)

# 3. 3 pórticos de acero grafito que abrazan la cubierta
for idx, py in enumerate((-0.72, 0.0, 0.72)):
    base_z = 0.48 + (py + 0.72) * 0.41
    for side_x in (-0.46, 0.46):
        crear_caja(f"Pilar_{idx}_{side_x}", (side_x, py, base_z + 0.25), (0.045, 0.045, 0.56), mat=mat_acero)
    crear_caja(f"Travesano_{idx}", (0, py, base_z + 0.53), (1.0, 0.05, 0.04), mat=mat_acero)

# 4. Cubierta naranja translúcida apoyada directamente en los pórticos
crear_caja("CubiertaNaranja", (0, 0, 1.04), (1.08, 2.12, 0.04), rot=(inclinacion, 0, 0), mat=mat_cubierta)

# Exportar a GLB
bpy.ops.export_scene.gltf(filepath=out_path, export_format='GLB')
print(f"OK: Modelo exportado en {out_path}")
