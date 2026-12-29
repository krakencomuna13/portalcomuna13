import bpy
import sys
import os

argv = sys.argv
out_path = "public/models/estacion-san-javier.glb"
if "--output" in argv:
    out_path = argv[argv.index("--output") + 1]
os.makedirs(os.path.dirname(out_path), exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)

def crear_material(nombre, color, metalness=0.15, roughness=0.45, alpha=1.0, emission=None):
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
    if emission and "Emission Color" in bsdf.inputs:
        bsdf.inputs["Emission Color"].default_value = (*emission, 1.0)
        bsdf.inputs["Emission Strength"].default_value = 1.6
    return mat

# Paleta oficial Metro de Medellín / Estación San Javier
mat_concreto = crear_material("ConcretoEstacion", (0.76, 0.78, 0.80), metalness=0.05, roughness=0.82)
mat_concreto_osc = crear_material("ConcretoOscuro", (0.28, 0.31, 0.35), metalness=0.1, roughness=0.75)
mat_verde_metro = crear_material("VerdeMetro", (0.04, 0.56, 0.30), metalness=0.15, roughness=0.35)
mat_acero = crear_material("AceroEstructural", (0.22, 0.26, 0.32), metalness=0.85, roughness=0.30)
mat_cubierta = crear_material("CubiertaMetalica", (0.86, 0.89, 0.92), metalness=0.55, roughness=0.28)
mat_vidrio = crear_material("VidrioEstacion", (0.14, 0.26, 0.38), metalness=0.1, roughness=0.10, alpha=0.52)
mat_luz = crear_material("LuzEstacion", (1.0, 0.92, 0.72), metalness=0.0, roughness=0.2, emission=(1.0, 0.88, 0.58))
mat_rieles = crear_material("Rieles", (0.35, 0.37, 0.40), metalness=0.90, roughness=0.25)

def crear_caja(nombre, loc, dim, rot=(0, 0, 0), mat=None):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = nombre
    obj.scale = dim
    if mat:
        obj.data.materials.append(mat)
    return obj

# 1. Base y columnas de soporte (viaducto)
crear_caja("BaseNivelCalle", (0, 0, 0.08), (3.4, 1.9, 0.16), mat=mat_concreto_osc)
for cx in (-1.25, 0.0, 1.25):
    for cy in (-0.55, 0.55):
        crear_caja(f"Columna_{cx}_{cy}", (cx, cy, 0.55), (0.22, 0.22, 0.90), mat=mat_concreto)

# 2. Plazoleta / Mezzanine intermedio de acceso y torniquetes
crear_caja("Mezzanine", (0, 0, 0.52), (2.8, 1.4, 0.10), mat=mat_concreto)
crear_caja("NucleoAcceso", (-0.85, 0.0, 0.34), (0.65, 0.95, 0.38), mat=mat_vidrio)
crear_caja("FranjaAcceso", (-0.85, 0.0, 0.55), (0.68, 0.98, 0.09), mat=mat_verde_metro)

# 3. Plataforma principal elevada (andén + vía)
crear_caja("LosaPlataforma", (0, 0, 1.02), (3.6, 1.75, 0.16), mat=mat_concreto)
crear_caja("CenefaVerdeFrente", (0, 0.89, 1.04), (3.64, 0.06, 0.14), mat=mat_verde_metro)
crear_caja("CenefaVerdeAtras", (0, -0.89, 1.04), (3.64, 0.06, 0.14), mat=mat_verde_metro)

# Rieles / vía férrea en el lado trasero
for ry in (-0.62, -0.36):
    crear_caja(f"Riel_{ry}", (0, ry, 1.12), (3.7, 0.05, 0.05), mat=mat_rieles)

# 4. Pórticos y columnas de la cubierta
for px in (-1.45, -0.48, 0.48, 1.45):
    for py in (-0.72, 0.72):
        crear_caja(f"PilarCubierta_{px}_{py}", (px, py, 1.52), (0.09, 0.09, 0.90), mat=mat_acero)
    crear_caja(f"VigaTecho_{px}", (px, 0, 1.98), (0.09, 1.68, 0.09), mat=mat_acero)

# 5. Cubierta metálica doble agua (estilo San Javier)
crear_caja("TechoIzq", (0, 0.44, 2.08), (3.75, 0.98, 0.07), rot=(0.14, 0, 0), mat=mat_cubierta)
crear_caja("TechoDer", (0, -0.44, 2.08), (3.75, 0.98, 0.07), rot=(-0.14, 0, 0), mat=mat_cubierta)
crear_caja("CumbreraVerde", (0, 0, 2.16), (3.78, 0.16, 0.08), mat=mat_verde_metro)

# 6. Barandas y vitrinas laterales
crear_caja("BarandaFrente", (0, 0.80, 1.28), (3.5, 0.04, 0.34), mat=mat_vidrio)
crear_caja("PasamanosFrente", (0, 0.80, 1.46), (3.52, 0.06, 0.04), mat=mat_acero)

# 7. Luminarias interiores cálidas
for lx in (-1.0, 0.0, 1.0):
    crear_caja(f"Luz_{lx}", (lx, 0.18, 1.92), (0.55, 0.10, 0.04), mat=mat_luz)

# 8. Módulo de transferencia / pasarela hacia el Metrocable (Línea J)
crear_caja("TorreTransferencia", (1.68, 0.15, 1.55), (0.55, 0.85, 1.15), mat=mat_concreto)
crear_caja("FranjaTransferencia", (1.68, 0.15, 2.05), (0.58, 0.88, 0.14), mat=mat_verde_metro)
crear_caja("TechoTransferencia", (1.68, 0.15, 2.22), (0.68, 0.98, 0.08), mat=mat_cubierta)

bpy.ops.export_scene.gltf(filepath=out_path, export_format="GLB")
print(f"OK: Estación San Javier exportada en {out_path}")
