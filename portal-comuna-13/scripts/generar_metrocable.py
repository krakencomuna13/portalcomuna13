import bpy
import sys
import os

argv = sys.argv
out_path = "public/models/metrocable.glb"
if "--output" in argv:
    out_path = argv[argv.index("--output") + 1]
os.makedirs(os.path.dirname(out_path), exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)

def crear_material(nombre, color, metalness=0.2, roughness=0.4, alpha=1.0):
    mat = bpy.data.materials.new(name=nombre)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Metallic"].default_value = metalness
    bsdf.inputs["Roughness"].default_value = roughness
    if alpha < 1.0:
        bsdf.inputs["Alpha"].default_value = alpha
        if hasattr(mat, "blend_method"):
            mat.blend_method = "BLEND"
    return mat

mat_cuerpo = crear_material("CabinaBlanca", (0.94, 0.96, 0.98), metalness=0.3, roughness=0.28)
mat_franja = crear_material("FranjaVerdeMetro", (0.06, 0.58, 0.32), metalness=0.15, roughness=0.35)
mat_vidrio = crear_material("VidrioCabina", (0.12, 0.22, 0.32), metalness=0.1, roughness=0.12, alpha=0.55)
mat_acero = crear_material("AceroSuspension", (0.14, 0.18, 0.24), metalness=0.88, roughness=0.3)

def crear_caja(nombre, loc, dim, rot=(0, 0, 0), mat=None):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = nombre
    obj.scale = dim
    if mat:
        obj.data.materials.append(mat)
    return obj

# 1. Base y techo de la cabina
crear_caja("BaseCabina", (0, 0, -0.32), (0.62, 0.62, 0.12), mat=mat_cuerpo)
crear_caja("FranjaInferior", (0, 0, -0.22), (0.63, 0.63, 0.08), mat=mat_franja)
crear_caja("TechoCabina", (0, 0, 0.34), (0.58, 0.58, 0.08), mat=mat_cuerpo)

# 2. Ventanales panorámicos
crear_caja("VidrioFrente", (0, 0.28, 0.06), (0.56, 0.03, 0.48), mat=mat_vidrio)
crear_caja("VidrioAtras", (0, -0.28, 0.06), (0.56, 0.03, 0.48), mat=mat_vidrio)
crear_caja("VidrioIzq", (-0.28, 0, 0.06), (0.03, 0.56, 0.48), mat=mat_vidrio)
crear_caja("VidrioDer", (0.28, 0, 0.06), (0.03, 0.56, 0.48), mat=mat_vidrio)

# 3. 4 parales de esquina
for sx in (-0.28, 0.28):
    for sy in (-0.28, 0.28):
        crear_caja(f"Paral_{sx}_{sy}", (sx, sy, 0.06), (0.05, 0.05, 0.52), mat=mat_acero)

# 4. Brazo de suspensión y pinza al cable
crear_caja("SoporteTecho", (0, 0, 0.42), (0.12, 0.12, 0.10), mat=mat_acero)
crear_caja("BrazoVertical", (0, -0.06, 0.68), (0.045, 0.045, 0.50), rot=(0.22, 0, 0), mat=mat_acero)
crear_caja("PinzaCable", (0, -0.12, 0.94), (0.14, 0.22, 0.07), mat=mat_acero)

bpy.ops.export_scene.gltf(filepath=out_path, export_format="GLB")
print(f"OK: Metrocable exportado en {out_path}")
