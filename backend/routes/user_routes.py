from flask import Blueprint, request, jsonify
from services.user_service import UserService
from utils.decorators import login_required, role_required
from flask import session

user_bp = Blueprint('user_bp', __name__)

@user_bp.route('/users', methods=['GET'])
@login_required
@role_required(['oficial', 'admin', 'sala_sieps'])
def get_users():
    """
    Obtiene una lista paginada de usuarios, con opción de búsqueda.
    """
    try:
        page = request.args.get('page', 1, type=int)
        limit = request.args.get('limit', 10, type=int)
        search_term = request.args.get('search', None, type=str)

        result = UserService.get_all(page=page, limit=limit, search_term=search_term)
        return jsonify({"ok": True, "data": result}), 200
    except Exception as e:
        return jsonify({"ok": False, "error": str(e)}), 500

@user_bp.route('/users/<int:id_usuario>', methods=['PUT'])
@login_required
@role_required(['oficial', 'admin'])
def update_user(id_usuario):
    """
    Actualiza los datos de un usuario.
    """
    try:
        data = request.get_json()
        if not data:
            return jsonify({"ok": False, "error": "No se enviaron datos"}), 400
        
        UserService.update(id_usuario, data)
        return jsonify({"ok": True, "message": "Usuario actualizado correctamente"}), 200
    except Exception as e:
        return jsonify({"ok": False, "error": str(e)}), 500

@user_bp.route('/users/<int:id_usuario>/status', methods=['PUT'])
@login_required
@role_required(['oficial', 'admin'])
def change_user_status(id_usuario):
    """
    Cambia el estado de un usuario (Activo/Inactivo).
    """
    try:
        data = request.get_json()
        nuevo_estado = data.get('estado')
        id_usuario_modificador = session.get('usuario_id')

        UserService.change_status(id_usuario, nuevo_estado, id_usuario_modificador)
        return jsonify({"ok": True, "message": f"Estado del usuario cambiado a {nuevo_estado}"}), 200
    except Exception as e:
        return jsonify({"ok": False, "error": str(e)}), 500

@user_bp.route('/users', methods=['POST'])
@login_required
@role_required(['oficial', 'admin'])
def create_user():
    """Crea un nuevo usuario."""
    data = request.get_json()
    if not data or not data.get('correo') or not data.get('password') or not data.get('rol'):
        return jsonify({"error": "Faltan datos requeridos (correo, password, rol)."}), 400
    
    try:
        new_user = UserService.create(data)
        return jsonify(new_user), 201
    except ValueError as e:
        return jsonify({"error": str(e)}), 400
    except Exception as e:
        return jsonify({"error": "Ocurrió un error en el servidor."}), 500

@user_bp.route('/roles', methods=['GET'])
@login_required
@role_required(['oficial', 'admin', 'sala_sieps'])
def get_roles():
    """Obtiene la lista de todos los roles."""
    roles = UserService.get_all_from_table('roles', 'nombre')
    return jsonify(roles)

@user_bp.route('/turnos', methods=['GET'])
@login_required
@role_required(['oficial', 'admin', 'sala_sieps'])
def get_turnos():
    """Obtiene la lista de todos los turnos."""
    turnos = UserService.get_all_from_table('turnos', 'nombre_turno')
    return jsonify(turnos)