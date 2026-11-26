import logging
import mysql.connector
from db.connection import get_connection
from utils.helpers import fetch_role_id, fetch_turno_id, hash_password, check_password

logger = logging.getLogger(__name__)


def authenticate_user(correo, password):
    """Autentica un usuario."""
    connection = None
    cursor = None
    try:
        connection = get_connection()
        cursor = connection.cursor(dictionary=True)
        cursor.execute("""
            SELECT u.id_usuario, u.nombre, u.apellido, u.rango, u.placa,
                   u.password_hash, r.nombre AS rol, u.estado
            FROM usuarios u
            JOIN roles r ON u.rol_id = r.id_rol
            WHERE u.correo = %(correo)s
        """, {'correo': correo})
        user = cursor.fetchone()
        if user and user['estado'] == 'ACTIVO' and check_password(password, user['password_hash']):
            return user
        return None
    finally:
        if cursor: cursor.close()
        if connection: connection.close()


def get_all_users():
    """Obtiene todos los usuarios."""
    connection = None
    cursor = None
    try:
        connection = get_connection()
        cursor = connection.cursor(dictionary=True)
        cursor.execute("""
            SELECT u.id_usuario, u.nombre, u.cedula, u.rango, u.placa, u.correo, u.telefono,
                   r.nombre AS rol, IFNULL(t.nombre_turno, 'No asignado') AS turno, u.estado
            FROM usuarios u
            JOIN roles r ON u.rol_id = r.id_rol
            LEFT JOIN turnos t ON u.turno_id = t.id_turno
            ORDER BY u.nombre
        """)
        return cursor.fetchall()
    except mysql.connector.Error as e:
        logger.error("Error al obtener usuarios: %s", e)
        raise
    finally:
        if cursor: cursor.close()
        if connection: connection.close()


def get_all_users_paginated(page=1, limit=10, search_term=None):
    """Obtiene usuarios paginados desde la vista vw_usuarios_detalle."""
    connection = None
    cursor = None
    try:
        connection = get_connection()
        cursor = connection.cursor(dictionary=True)

        params = {}
        where_clauses = []

        if search_term:
            term = f"%{search_term.lower()}%"
            where_clauses.append("""(
                LOWER(nombre) LIKE %(term)s OR LOWER(apellido) LIKE %(term)s OR
                LOWER(cedula) LIKE %(term)s OR LOWER(rango) LIKE %(term)s OR LOWER(rol) LIKE %(term)s
            )""")
            params['term'] = term

        where_sql = f"WHERE {' AND '.join(where_clauses)}" if where_clauses else ""

        cursor.execute(f"SELECT COUNT(*) AS total FROM vw_usuarios_detalle {where_sql}", params)
        total_records = cursor.fetchone()['total']

        offset = (page - 1) * limit
        params['limit'] = limit
        params['offset'] = offset

        cursor.execute(f"""
            SELECT id_usuario, nombre, apellido, cedula, rango, correo, estado, rol, nombre_turno
            FROM vw_usuarios_detalle {where_sql}
            ORDER BY nombre, apellido
            LIMIT %(limit)s OFFSET %(offset)s
        """, params)
        paginated_users = cursor.fetchall()

        return {'users': paginated_users, 'total': total_records}
    except mysql.connector.Error as e:
        logger.error("Error al obtener usuarios paginados: %s", e)
        raise
    finally:
        if cursor: cursor.close()
        if connection: connection.close()


def create_user(data):
    """Crea un nuevo usuario con hash bcrypt."""
    connection = None
    cursor = None
    try:
        id_rol = fetch_role_id(data['rol'])
        id_turno = fetch_turno_id(data.get('turno'))
        if not id_rol:
            raise ValueError("El rol especificado no es valido.")

        connection = get_connection()
        cursor = connection.cursor()
        cursor.execute("""
            INSERT INTO usuarios (nombre, cedula, rango, placa, correo, telefono, password_hash, rol_id, turno_id, estado)
            VALUES (%(nombre)s, %(cedula)s, %(rango)s, %(placa)s, %(correo)s, %(telefono)s, %(password_hash)s, %(rol_id)s, %(turno_id)s, 'Activo')
        """, {
            'nombre':        data['nombre'],
            'cedula':        data['cedula'],
            'rango':         data.get('rango'),
            'placa':         data.get('placa'),
            'correo':        data['correo'],
            'telefono':      data.get('telefono'),
            'password_hash': hash_password(data['password']),
            'rol_id':        id_rol,
            'turno_id':      id_turno,
        })
        new_user_id = cursor.lastrowid
        connection.commit()
        data.pop('password', None)
        return {"id_usuario": new_user_id, **data}

    except mysql.connector.IntegrityError as e:
        if connection: connection.rollback()
        msg = str(e)
        if 'uq_usuarios_correo' in msg.lower() or 'correo' in msg.lower():
            raise ValueError("El correo electronico ya esta en uso.")
        if 'uq_usuarios_cedula' in msg.lower() or 'cedula' in msg.lower():
            raise ValueError("La cedula ya esta registrada.")
        raise ValueError(f"Error de integridad: {e}")
    except mysql.connector.Error as e:
        if connection: connection.rollback()
        logger.error("Error al crear usuario: %s", e)
        raise
    finally:
        if cursor: cursor.close()
        if connection: connection.close()


def update_user(user_id, data):
    """Actualiza un usuario existente."""
    connection = None
    cursor = None
    try:
        connection = get_connection()
        cursor = connection.cursor()

        update_fields = []
        params = {'id_usuario': user_id}

        if 'rol' in data:
            id_rol = fetch_role_id(data['rol'])
            if not id_rol: raise ValueError("Rol invalido")
            update_fields.append("rol_id = %(id_rol)s")
            params['id_rol'] = id_rol

        if 'turno' in data:
            id_turno = fetch_turno_id(data['turno'])
            update_fields.append("turno_id = %(id_turno)s")
            params['id_turno'] = id_turno

        allowed_fields = ['nombre', 'cedula', 'rango', 'placa', 'correo', 'telefono', 'estado']
        for field in allowed_fields:
            if field in data:
                update_fields.append(f"{field} = %({field})s")
                params[field] = data[field]

        if not update_fields:
            return {"message": "No se proporcionaron campos para actualizar."}

        cursor.execute(
            f"UPDATE usuarios SET {', '.join(update_fields)} WHERE id_usuario = %(id_usuario)s",
            params
        )
        if cursor.rowcount == 0:
            raise ValueError("El usuario no fue encontrado o no se realizaron cambios.")

        connection.commit()
        return {"id_usuario": user_id, **data}

    except mysql.connector.Error as e:
        if connection: connection.rollback()
        logger.error("Error al actualizar usuario: %s", e)
        raise
    finally:
        if cursor: cursor.close()
        if connection: connection.close()


def get_all_roles():
    return _get_all_from_table('roles', 'id_rol')


def get_all_turnos():
    return _get_all_from_table('turnos', 'id_turno')


def _get_all_from_table(table_name, order_by_column):
    """Obtiene registros de una tabla con whitelist."""
    allowed = {'roles': 'id_rol', 'turnos': 'id_turno'}
    if table_name not in allowed or order_by_column != allowed[table_name]:
        raise ValueError(f"Tabla o columna no permitida: {table_name}.{order_by_column}")

    connection = None
    cursor = None
    try:
        connection = get_connection()
        cursor = connection.cursor(dictionary=True)
        cursor.execute(f"SELECT * FROM {table_name} ORDER BY {order_by_column}")
        return cursor.fetchall()
    except mysql.connector.Error as e:
        logger.error("Error al obtener datos de %s: %s", table_name, e)
        raise
    finally:
        if cursor: cursor.close()
        if connection: connection.close()
