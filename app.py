from flask import Flask, render_template, request, jsonify

app = Flask(__name__)

# Lista para almacenar contactos (en producción usa una base de datos)
contactos = []

@app.route('/')
def index():
    return render_template('index.html')

# **RUTAS API PARA CONTACTOS**

# Obtener todos los contactos
@app.route('/api/contactos', methods=['GET'])
def obtener_contactos():
    return jsonify(contactos)

# Obtener un contacto específico por ID
@app.route('/api/contactos/<string:contacto_id>', methods=['GET'])
def obtener_contacto(contacto_id):
    contacto = next((c for c in contactos if c['id'] == contacto_id), None)
    if contacto:
        return jsonify(contacto)
    return jsonify({'error': 'Contacto no encontrado'}), 404

# Crear nuevo contacto
@app.route('/api/contactos', methods=['POST'])
def crear_contacto():
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No se recibieron datos'}), 400
        
        # Validar campos requeridos
        if not all(k in data for k in ('id', 'nombre', 'telefono')):
            return jsonify({'error': 'Faltan campos requeridos'}), 400
        
        # Validar que no exista el ID
        if any(c['id'] == data['id'] for c in contactos):
            return jsonify({'error': 'Ya existe un contacto con ese ID'}), 409
        
        nuevo_contacto = {
            'id': str(data['id']).strip(),
            'nombre': str(data['nombre']).strip(),
            'telefono': str(data['telefono']).strip()
        }
        
        contactos.append(nuevo_contacto)
        return jsonify({'mensaje': 'Contacto agregado exitosamente'}), 201
        
    except Exception as e:
        return jsonify({'error': f'Error interno del servidor: {str(e)}'}), 500

# Actualizar contacto existente
@app.route('/api/contactos/<string:contacto_id>', methods=['PUT'])
def actualizar_contacto(contacto_id):
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No se recibieron datos'}), 400
        
        # Buscar el contacto
        contacto = next((c for c in contactos if c['id'] == contacto_id), None)
        if not contacto:
            return jsonify({'error': 'Contacto no encontrado'}), 404
        
        # Si se está cambiando el ID, verificar que no exista
        if data['id'] != contacto_id:
            if any(c['id'] == data['id'] for c in contactos):
                return jsonify({'error': 'Ya existe un contacto con ese ID'}), 409
        
        # Actualizar los datos
        contacto['id'] = str(data['id']).strip()
        contacto['nombre'] = str(data['nombre']).strip()
        contacto['telefono'] = str(data['telefono']).strip()
        
        return jsonify({'mensaje': 'Contacto actualizado exitosamente'})
        
    except Exception as e:
        return jsonify({'error': f'Error interno del servidor: {str(e)}'}), 500

# Eliminar contacto
@app.route('/api/contactos/<string:contacto_id>', methods=['DELETE'])
def eliminar_contacto(contacto_id):
    try:
        global contactos
        contactos_originales = len(contactos)
        contactos = [c for c in contactos if c['id'] != contacto_id]
        
        if len(contactos) == contactos_originales:
            return jsonify({'error': 'Contacto no encontrado'}), 404
        
        return jsonify({'mensaje': 'Contacto eliminado exitosamente'})
        
    except Exception as e:
        return jsonify({'error': f'Error interno del servidor: {str(e)}'}), 500

# Manejo de errores
@app.errorhandler(404)
def not_found(error):
    return jsonify({'error': 'Endpoint no encontrado'}), 404

@app.errorhandler(500)
def internal_error(error):
    return jsonify({'error': 'Error interno del servidor'}), 500

if __name__ == '__main__':
    print("🚀 Iniciando servidor Flask...")
    print("📱 Accede a: http://localhost:5000")
    print("🔧 Modo desarrollo activado")
    app.run(debug=True, host='0.0.0.0', port=8000)
