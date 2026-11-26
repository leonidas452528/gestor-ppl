import logging
import mysql.connector
from db.connection import get_connection
from datetime import datetime

logger = logging.getLogger(__name__)


def get_ppls_para_traslado():
    """Obtiene PPLs con comportamiento 'Malo' pendientes de traslado."""
    connection = None
    cursor = None
    try:
        connection = get_connection()
        cursor = connection.cursor(dictionary=True)
        cursor.execute("""
            SELECT p.id_ppl, p.nombre, p.cedula, p.delito, p.ubicacion_actual,
                   p.estado, p.estado_salud, p.comportamiento, p.fecha_captura,
                   u.nombre AS custodio_nombre
            FROM ppls p
            LEFT JOIN usuarios u ON p.custodio_id = u.id_usuario
            WHERE p.comportamiento = 'Malo' AND p.estado != 'Trasladado'
            ORDER BY p.fecha_captura DESC
        """)
        return cursor.fetchall()
    except mysql.connector.Error as e:
        logger.error("Error al obtener PPLs para traslado: %s", e)
        raise
    finally:
        if cursor: cursor.close()
        if connection: connection.close()


def autorizar_traslado(ppl_id, destino, tipo_destino, id_uniformado):
    """Autoriza un traslado de un PPL."""
    connection = None
    cursor = None
    try:
        connection = get_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute("""
            SELECT id_ppl, nombre, cedula, delito, ubicacion_actual
            FROM ppls WHERE id_ppl = %(ppl_id)s
        """, {'ppl_id': ppl_id})
        ppl_data = cursor.fetchone()
        if not ppl_data:
            raise ValueError("PPL no encontrado")

        cursor.execute("""
            SELECT nombre, apellido, rango, placa
            FROM usuarios WHERE id_usuario = %(user_id)s
        """, {'user_id': id_uniformado})
        user_data = cursor.fetchone()
        if not user_data:
            raise ValueError("Usuario no encontrado")

        uniformado_dict = {
            'nombre':   user_data['nombre'],
            'apellido': user_data['apellido'] or '',
            'rango':    user_data['rango'] or 'N/A',
            'placa':    user_data['placa'] or 'N/A'
        }

        fecha_actual = datetime.now().strftime('%Y-%m-%d')

        cursor.execute(
            "UPDATE ppls SET estado = 'Trasladado' WHERE id_ppl = %(ppl_id)s",
            {'ppl_id': ppl_id}
        )
        cursor.execute("""
            INSERT INTO traslados (ppl_id, tipo_destino, destino, motivo, fecha_traslado)
            VALUES (%(ppl_id)s, %(tipo_destino)s, %(destino)s, %(motivo)s, %(fecha_traslado)s)
        """, {
            'ppl_id':       ppl_id,
            'tipo_destino': tipo_destino,
            'destino':      destino,
            'motivo':       f'Traslado autorizado. Origen: {ppl_data["ubicacion_actual"]}',
            'fecha_traslado': fecha_actual,
        })
        connection.commit()
        logger.info("Traslado autorizado para PPL %s hacia %s", ppl_id, destino)

        return {
            'ppl':         ppl_data,
            'uniformado':  uniformado_dict,
            'destino':     destino,
            'tipo_destino': tipo_destino,
            'fecha':       fecha_actual
        }

    except mysql.connector.Error as e:
        if connection: connection.rollback()
        logger.error("Error al autorizar traslado: %s", e)
        raise
    finally:
        if cursor: cursor.close()
        if connection: connection.close()


def get_all_traslados():
    """Obtiene todos los traslados registrados."""
    connection = None
    cursor = None
    try:
        connection = get_connection()
        cursor = connection.cursor(dictionary=True)
        cursor.execute("""
            SELECT t.id_traslado, t.ppl_id, t.tipo_destino, t.destino, t.motivo, t.fecha_traslado,
                   p.nombre AS ppl_nombre, p.cedula AS ppl_cedula, p.delito AS ppl_delito
            FROM traslados t
            JOIN ppls p ON t.ppl_id = p.id_ppl
            ORDER BY t.fecha_traslado DESC
        """)
        return cursor.fetchall()
    except mysql.connector.Error as e:
        logger.error("Error al obtener traslados: %s", e)
        raise
    finally:
        if cursor: cursor.close()
        if connection: connection.close()
