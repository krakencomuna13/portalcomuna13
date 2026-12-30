import bpy
import bmesh
import math
from mathutils import Vector

# 1. Limpiar escena
bpy.ops.wm.read_factory_settings(use_empty=True)

def limpiar_y_aplicar(obj):
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    obj.select_set(False)

def get_altura_terraza(z_three, x_three=0.0):
    """Misma topografía suave que Diorama3D.tsx, sin escalones duros."""
    # Transición continua entre 0.97 (San Javier, z=3.2) y 2.86 (Cima, z=-3.2)
    t = max(0.0, min(1.0, (3.2 - z_three) / 6.4))
    suave = 0.97 + (2.86 - 0.97) * (t ** 1.15)
    # Micro-relieve orgánico lateral para realismo de ladera antioqueña
    ondulacion = math.sin(x_three * 0.75) * 0.045 + math.cos(z_three * 1.1 + x_three * 0.4) * 0.03
    return suave + ondulacion

# ---------------------------------------------------------
# 2. MATERIALES PBR (Concreto húmedo, Tierra/Pasto, Acero, Rojo Perforado)
# ---------------------------------------------------------
def crear_mat_pbr(nombre, color_base, metallic=0.0, roughness=0.75):
    mat = bpy.data.materials.new(name=nombre)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color_base, 1.0)
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    return mat

mat_ladera = crear_mat_pbr("PBR_Ladera_Comuna13", (0.18, 0.24, 0.14), metallic=0.0, roughness=0.92)
mat_concreto = crear_mat_pbr("PBR_Concreto_Humedo", (0.36, 0.37, 0.38), metallic=0.0, roughness=0.68)
mat_acero = crear_mat_pbr("PBR_Acero_Estructural", (0.12, 0.14, 0.17), metallic=0.88, roughness=0.32)
mat_rojo_c13 = crear_mat_pbr("PBR_Rojo_Perforado_C13", (0.78, 0.12, 0.10), metallic=0.35, roughness=0.42)
mat_peldaño = crear_mat_pbr("PBR_Peldano_Escalera", (0.28, 0.31, 0.35), metallic=0.75, roughness=0.40)

# ---------------------------------------------------------
# 3. GENERAR LADERA CONTINUA DE ALTA PRECISIÓN (Reemplaza cajas verdes)
# ---------------------------------------------------------
def crear_ladera_continua():
    mesh = bpy.data.meshes.new("Ladera_Comuna13_Mesh")
    obj = bpy.data.objects.new("Ladera_Comuna13", mesh)
    bpy.context.collection.objects.link(obj)

    bm = bmesh.new()
    nx, nz = 48, 48
    w, d = 9.0, 7.6
    verts = []

    for iz in range(nz + 1):
        row = []
        v_z = -d / 2 + (d * iz / nz)  # eje Y en Blender -> Z en Three.js
        for ix in range(nx + 1):
            v_x = -w / 2 + (w * ix / nx)
            h = get_altura_terraza(-v_z, v_x)
            row.append(bm.verts.new((v_x, v_z, h)))
        verts.append(row)

    for iz in range(nz):
        for ix in range(nx):
            bm.faces.new((verts[iz][ix], verts[iz][ix + 1], verts[iz + 1][ix + 1], verts[iz + 1][ix]))

    bm.to_mesh(mesh)
    bm.free()

    for poly in mesh.polygons:
        poly.use_smooth = True

    obj.data.materials.append(mat_ladera)
    limpiar_y_aplicar(obj)
    return obj

# ---------------------------------------------------------
# 4. GENERAR ESCALERAS ELÉCTRICAS C13 (Pivote exacto en Z=0)
# ---------------------------------------------------------
def crear_escaleras_c13():
    coleccion = bpy.data.collections.new("Escaleras_C13")
    bpy.context.scene.collection.children.link(coleccion)

    largo = 1.65
    ancho = 0.56
    alto = 0.72
    angulo = math.atan2(alto, largo)

    def agregar_caja(nombre, loc, dim, rot=(0, 0, 0), mat=mat_acero):
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc, rotation=rot)
        o = bpy.context.active_object
        o.name = nombre
        o.scale = (dim[0], dim[1], dim[2])
        o.data.materials.append(mat)
        limpiar_y_aplicar(o)
        return o

    # Base de concreto asentada en Z = 0
    agregar_caja("Base_Inferior", (0, -largo / 2, 0.05), (ancho + 0.14, 0.28, 0.10), mat=mat_concreto)
    agregar_caja("Base_Superior", (0, largo / 2, alto - 0.05), (ancho + 0.14, 0.28, 0.10), mat=mat_concreto)

    # Vigas laterales inclinadas
    hip = math.hypot(largo, alto)
    for sx in (-ancho / 2, ancho / 2):
        agregar_caja(
            f"Viga_Lateral_{'I' if sx < 0 else 'D'}",
            (sx, 0, alto / 2),
            (0.06, hip, 0.12),
            rot=(angulo, 0, 0),
            mat=mat_acero,
        )

    # Cubierta roja perforada icónica de la Comuna 13
    agregar_caja(
        "Cubierta_Roja_Principal",
        (0, 0, alto / 2 + 0.44),
        (ancho + 0.26, hip + 0.18, 0.045),
        rot=(angulo, 0, 0),
        mat=mat_rojo_c13,
    )
    # Columnas de soporte desde la base hasta la cubierta
    for t in (-0.42, 0.0, 0.42):
        py = t * largo
        pz_base = (t + 0.5) * alto
        for sx in (-ancho / 2 - 0.04, ancho / 2 + 0.04):
            agregar_caja(
                f"Columna_{t:.1f}_{sx:.1f}",
                (sx, py, pz_base + 0.22),
                (0.04, 0.04, 0.44),
                mat=mat_acero,
            )

    # Peldaños escalonados base (los animados se superponen en Three.js)
    n_peldanos = 14
    for i in range(n_peldanos):
        f = i / (n_peldanos - 1)
        py = (f - 0.5) * (largo * 0.92)
        pz = f * alto + 0.03
        agregar_caja(f"Peldano_{i}", (0, py, pz), (ancho - 0.10, 0.11, 0.045), mat=mat_peldaño)

# Ejecutar generación y exportar GLBs separados
ladera = crear_ladera_continua()
bpy.ops.object.select_all(action='DESELECT')
ladera.select_set(True)
bpy.ops.export_scene.gltf(
    filepath="public/models/ladera-comuna13.glb",
    use_selection=True,
    export_format='GLB',
    export_apply=True,
)

# Limpiar ladera y generar + exportar escaleras-pro.glb
bpy.data.objects.remove(ladera, do_unlink=True)
crear_escaleras_c13()
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(
    filepath="public/models/escaleras-pro.glb",
    use_selection=True,
    export_format='GLB',
    export_apply=True,
)

print("OK: Generados public/models/ladera-comuna13.glb y public/models/escaleras-pro.glb")
