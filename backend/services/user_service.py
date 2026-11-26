import logging
import mysql.connector
from db.connection import get_connection
from utils.helpers import fetch_role_id, fetch_turno_id, hash_password, check_password

logger = logging.getLogger(__name__)


class UserService:

    @staticmethod
    def get_all(page=1, limit=10, search_term=None):
        """Obtiene una lista paginada de usuarios."""
        connection = get_connection()
        cursor = connection.cursor(dictionary=True)
        try:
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
            logger.error("Error al obtener usuarios: %s", e)
            raise
        finally:
            cursor.close()
            connection.close()

    @staticmethod
    def update(id_usuario, data):
        """Actualiza los datos de un usuario especifico."""
        connection = get_connection()
        cursor = connection.cursor()
        try:
            allowed_fields = {'nombre', 'apellido', 'cedula', 'rango', 'correo', 'telefono', 'placa', 'estado'}
            update_fields = []
            params = {'id_usuario': id_usuario}

            for key, value in data.items():
                if key in allowed_fields:
                    update_fields.append(f"{key} = %({key})s")
                    params[key] = value

            if 'rol' in data:
                id_rol = fetch_role_id(data['rol'])
                if not id_rol: raise ValueError("Rol invalido")
                update_fields.append("rol_id = %(id_rol)s")
                params['id_rol'] = id_rol

            if 'turno' in data:
                id_turno = fetch_turno_id(data['turno'])
                update_fields.append("turno_id = %(id_turno)s")
                params['id_turno'] = id_turno

            if update_fields:
                cursor.execute(
                    f"UPDATE usuarios SET {', '.join(update_fields)} WHERE id_usuario = %(id_usuario)s",
                    params
                )
                connection.commit()
                return {"id_usuario": id_usuario, **data}
            return {"message": "No se proporcionaron campos para actualizar."}

        finally:
            cursor.close()
            connection.close()

    @staticmethod
    def change_status(id_usuario, nuevo_estado, id_usuario_modificador):
        """Llama al procedimiento almacenado para cambiar el estado de un usuario."""
        connection = get_connection()
        cursor = connection.cursor()
        try:
            cursor.callproc('cambiar_estado_usuario', [id_usuario, nuevo_estado, id_usuario_modificador])
            connection.commit()
        finally:
            cursor.close()
            connection.close()

    @staticmethod
    def create(data):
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
                INSERT INTO usuarios (nombre, apellido, cedula, rango, placa, correo, telefono, password_hash, rol_id, turno_id, estado)
                VALUES (%(nombre)s, %(apellido)s, %(cedula)s, %(rango)s, %(placa)s, %(correo)s, %(telefono)s, %(password_hash)s, %(rol_id)s, %(turno_id)s, 'Activo')
            """, {
                'nombre':        data['nombre'],
                'apellido':      data.get('apellido'),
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

    @staticmethod
    def get_all_from_table(table_name, order_by_column):
        """Obtiene todos los registros de una tabla (roles, turnos) con whitelist."""
        allowed = {'roles': 'nombre', 'turnos': 'nombre_turno'}
        if table_name not in allowed or order_by_column != allowed[table_name]:
            raise ValueError(f"Tabla o columna no permitida: {table_name}.{order_by_column}")

        connection = get_connection()
        cursor = connection.cursor(dictionary=True)
        try:
            cursor.execute(f"SELECT * FROM {table_name} ORDER BY {order_by_column}")
            return cursor.fetchall()
        finally:
            cursor.close()
            connection.close()

    @staticmethod
    def authenticate(correo, password):
        """Autentica un usuario y devuelve sus datos si las credenciales son correctas."""
        connection = get_connection()
        cursor = connection.cursor(dictionary=True)
        try:
            cursor.execute("""
                SELECT u.id_usuario, u.nombre, u.apellido, u.rango, u.placa,
                       u.password_hash, r.nombre AS rol, u.estado
                FROM usuarios u
                JOIN roles r ON u.rol_id = r.id_rol
                WHERE u.correo = %(correo)s
            """, {'correo': correo})
            user = cursor.fetchone()

            if user and user['estado'].upper() == 'ACTIVO':
                if check_password(password, user['password_hash']):
                    user.pop('password_hash', None)
                    return user
            return None
        finally:
            cursor.close()
            connection.close()
