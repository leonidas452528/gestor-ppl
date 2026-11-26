import logging
import mysql.connector
from db.connection import get_connection
from utils.helpers import check_password

logger = logging.getLogger(__name__)

PERMISOS_POR_ROL = {
    'oficial':            ['dashboard', 'registro', 'seguimiento', 'estadisticas', 'minuta-poblacion', 'usuarios', 'gestion-personal', 'traslados'],
    'comandante_guardia': ['dashboard', 'minuta-poblacion', 'traslados'],
    'suboficial':         ['dashboard', 'registro', 'seguimiento'],
    'custodio':           ['dashboard', 'registro', 'seguimiento'],
    'sala_sieps':         ['dashboard', 'registro', 'seguimiento', 'estadisticas', 'minuta-poblacion', 'usuarios'],
    'centinela':          ['dashboard', 'estadisticas', 'seguimiento']
}

def verify_user(correo, password):
    connection = None
    cursor = None
    try:
        connection = get_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute("""
            SELECT u.id_usuario, u.nombre, u.password_hash, r.nombre AS rol, t.nombre_turno AS turno
            FROM usuarios u
            JOIN roles r ON u.rol_id = r.id_rol
            LEFT JOIN turnos t ON u.turno_id = t.id_turno
            WHERE u.correo = %(correo)s AND LOWER(u.estado) = 'activo'
        """, {'correo': correo})

        user_data = cursor.fetchone()

        if user_data and check_password(password, user_data.get('password_hash')):
            del user_data['password_hash']
            user_data['permisos'] = PERMISOS_POR_ROL.get(user_data.get('rol'), [])
            logger.info("Login exitoso para: %s", correo)
            return user_data

        logger.warning("Login fallido para: %s", correo)
        return None

    except mysql.connector.Error as e:
        logger.error("Error en verificacion de usuario: %s", e)
        return None
    finally:
        if cursor: cursor.close()
        if connection: connection.close()
