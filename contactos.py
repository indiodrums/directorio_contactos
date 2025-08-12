# contactos.py

# Diccionario global para almacenar contactos en memoria
contactos = {}

# Crear un nuevo contacto
def agregar_contacto(id, nombre, telefono):
    contactos[id] = {"id": id, "nombre": nombre, "telefono": telefono}

# Obtener todos los contactos
def obtener_contactos():
    return list(contactos.values())

# Obtener un contacto específico por ID
def obtener_contacto(id):
    return contactos.get(id)

# Actualizar un contacto existente
def actualizar_contacto(id, nombre, telefono):
    if id in contactos:
        contactos[id] = {"id": id, "nombre": nombre, "telefono": telefono}
        return True
    return False

# Eliminar un contacto por ID
def eliminar_contacto(id):
    return contactos.pop(id, None)