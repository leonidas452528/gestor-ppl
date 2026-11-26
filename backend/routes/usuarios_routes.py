import logging
from flask import Blueprint, request, jsonify, session
from services import usuarios_service
from utils.decorators import login_required, role_required
from utils.bitacora import registrar_actividad
import mysql.connector

logger = logging.getLogger(__name__)

usuarios_bp = Blueprint('usuarios_bp', __name__)

@usuarios_bp.route('/usuarios', methods=['GET'])
@login_required
def get_usuarios():
    """Obtiene usuarios con paginación y búsqueda."""
    try:
        page = request.args.get('page', 1, type=int)
        limit = request.args.get('limit', 10, type=int)
        search_term = request.args.get('search', None, type=str)

        result = usuarios_service.get_all_users_paginated(page=page, limit=limit, search_term=search_term)

        role_map = {
            'oficial': 'Oficiales',
            'comandante_guardia': 'Comandantes de Guardia',
            'suboficial': 'Suboficiales',
            'custodio': 'Custodios',
            'centinela': 'Centinelas',
            'sala_sieps': 'Sala SIEPS'
        }

        for usuario in result['users']:
            rol_db = usuario.get('rol')
            if rol_db:
                usuario['rol'] = role_map.get(rol_db, rol_db)

        return jsonify({"ok": True, "users": result['users'], "total": result['total']}), 200
    except mysql.connector.Error as e:
        logger.error("Error de BD al obtener usuarios: %s", e)
        return jsonify({"ok": False, "error": "Error de base de datos"}), 500
    except Exception as e:
        logger.error("Error al obtener usuarios: %s", e)
        return jsonify({"ok": False, "error": "Error interno del servidor"}), 500

@usuarios_bp.route('/usuarios', methods=['POST'])
@login_required
@role_required(['oficial', 'sala_sieps'])
def create_usuario():
    """Crea un nuevo usuario."""
    data = request.get_json()
    required_fields = ['nombre', 'cedula', 'correo', 'password', 'rol']
    if not all(field in data for field in required_fields):
        return jsonify({"ok": False, "error": "Faltan campos obligatorios"}), 400

    try:
        new_user = usuarios_service.create_user(data)

        registrar_actividad(
            id_usuario=session.get('usuario_id'),
            accion=f"Creacion de usuario: {data.get('nombre')} ({data.get('rol')})",
            ip_origen=request.remote_addr
        )

        return jsonify({"ok": True, "data": new_user}), 201
    except ValueError as e:
        return jsonify({"ok": False, "error": str(e)}), 400
    except Exception as e:
        logger.error("Error al crear usuario: %s", e)
        return jsonify({"ok": False, "error": "Error interno del servidor"}), 500

@usuarios_bp.route('/usuarios/<int:user_id>', methods=['PUT'])
@login_required
@role_required(['oficial', 'sala_sieps'])
def update_usuario(user_id):
    """Actualiza un usuario existente."""
    data = request.get_json()
    if not data:
        return jsonify({"ok": False, "error": "No se enviaron datos para actualizar"}), 400

    try:
        updated_user = usuarios_service.update_user(user_id, data)

        registrar_actividad(
            id_usuario=session.get('usuario_id'),
            accion=f"Actualizacion de usuario ID: {user_id}",
            ip_origen=request.remote_addr
        )

        return jsonify({"ok": True, "data": updated_user}), 200
    except ValueError as e:
        return jsonify({"ok": False, "error": str(e)}), 404
    except Exception as e:
        logger.error("Error al actualizar usuario %s: %s", user_id, e)
        return jsonify({"ok": False, "error": "Error interno del servidor"}), 500

# Endpoints para Roles y Turnos

@usuarios_bp.route('/roles', methods=['GET'])
@login_required
def get_roles():
    """Obtiene la lista de todos los roles."""
    try:
        roles = usuarios_service.get_all_roles()
        return jsonify({"ok": True, "data": roles}), 200
    except Exception as e:
        logger.error("Error al obtener roles: %s", e)
        return jsonify({"ok": False, "error": "Error al obtener roles"}), 500

@usuarios_bp.route('/turnos', methods=['GET'])
@login_required
def get_turnos():
    """Obtiene la lista de todos los turnos."""
    try:
        turnos = usuarios_service.get_all_turnos()
        return jsonify({"ok": True, "data": turnos}), 200
    except Exception as e:
        logger.error("Error al obtener turnos: %s", e)
        return jsonify({"ok": False, "error": "Error al obtener turnos"}), 500
