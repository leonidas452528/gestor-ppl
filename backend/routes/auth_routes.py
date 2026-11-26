import logging
from flask import Blueprint, request, jsonify, session
from services.user_service import UserService
from utils.bitacora import registrar_actividad
from extensions import limiter

logger = logging.getLogger(__name__)

auth_bp = Blueprint('auth_bp', __name__)

@auth_bp.route('/login', methods=['POST'])
@limiter.limit("5 per minute")
def login():
    """Endpoint para iniciar sesion con rate limiting (5 intentos/minuto por IP)."""
    data = request.get_json()
    if not data or 'correo' not in data or 'password' not in data:
        return jsonify({"ok": False, "error": "Faltan los campos 'correo' y 'password'"}), 400

    correo = data['correo'].strip()
    password = data['password']

    if len(correo) < 5 or len(password) < 4:
        return jsonify({"ok": False, "error": "Credenciales invalidas"}), 401

    user = UserService.authenticate(correo, password)

    if user:
        session['usuario_id'] = user['id_usuario']
        session['nombre'] = user['nombre']
        session['apellido'] = user.get('apellido', '')
        session['rango'] = user.get('rango', '')
        session['placa'] = user.get('placa', '')
        session['rol'] = user['rol']

        registrar_actividad(
            id_usuario=user['id_usuario'],
            accion=f"Inicio de sesion - {user['nombre']} ({user['rol']})",
            ip_origen=request.remote_addr
        )

        return jsonify({"ok": True, "data": user}), 200
    else:
        logger.warning("Login fallido desde IP: %s para: %s", request.remote_addr, correo)
        return jsonify({"ok": False, "error": "Credenciales invalidas o usuario inactivo"}), 401

@auth_bp.route('/logout', methods=['POST'])
def logout():
    """Endpoint para cerrar sesion."""
    user_id = session.get('usuario_id')
    if user_id:
        registrar_actividad(
            id_usuario=user_id,
            accion="Cierre de sesion",
            ip_origen=request.remote_addr
        )
    session.clear()
    return jsonify({"ok": True, "message": "Sesion cerrada correctamente"}), 200

@auth_bp.route('/check-session', methods=['GET'])
def check_session():
    """Endpoint para verificar si hay una sesion activa."""
    if 'usuario_id' in session:
        user_data = {
            'id_usuario': session['usuario_id'],
            'nombre': session['nombre'],
            'apellido': session.get('apellido'),
            'rango': session.get('rango'),
            'placa': session.get('placa'),
            'rol': session['rol']
        }
        return jsonify({"is_logged_in": True, "data": user_data}), 200
    else:
        return jsonify({"is_logged_in": False}), 200
