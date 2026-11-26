from functools import wraps
from flask import session, jsonify, request

def login_required(f):
    """
    Decorador para verificar que un usuario ha iniciado sesion.
    Si no hay un 'usuario_id' en la sesion, devuelve un error 401.
    """
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if 'usuario_id' not in session:
            return jsonify({"ok": False, "error": "Acceso no autorizado. Se requiere iniciar sesion."}), 401
        return f(*args, **kwargs)
    return decorated_function

def role_required(allowed_roles):
    """
    Decorador para verificar que el usuario tiene uno de los roles permitidos.
    Debe usarse DESPUES de @login_required.
    """
    def decorator(f):
        @wraps(f)
        def decorated_function(*args, **kwargs):
            # Asume que @login_required ya se ejecuto, por lo que 'rol' deberia estar en la sesion.
            user_rol = session.get('rol')
            if not user_rol or user_rol not in allowed_roles:
                return jsonify({"ok": False, "error": "Permiso denegado. Rol no autorizado."}), 403
            return f(*args, **kwargs)
        return decorated_function
    return decorator
