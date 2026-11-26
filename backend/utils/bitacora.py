import logging
import mysql.connector
from db.connection import get_connection

logger = logging.getLogger(__name__)


def registrar_actividad(id_usuario, accion, ip_origen=None):
    """
    Registra una accion en la tabla bitacora_actividad.
    No lanza excepciones para no interrumpir el flujo principal.
    """
    connection = None
    cursor = None
    try:
        connection = get_connection()
        cursor = connection.cursor()
        cursor.execute("""
            INSERT INTO bitacora_actividad (id_usuario, accion, ip_origen)
            VALUES (%(id_usuario)s, %(accion)s, %(ip_origen)s)
        """, {
            'id_usuario': id_usuario,
            'accion':     (accion or 'Sin descripcion')[:255],
            'ip_origen':  (ip_origen or 'desconocida')[:45]
        })
        connection.commit()
    except mysql.connector.Error as e:
        logger.warning("No se pudo registrar en bitacora: %s", e)
        if connection:
            try: connection.rollback()
            except Exception: pass
    finally:
        if cursor: cursor.close()
        if connection: connection.close()
