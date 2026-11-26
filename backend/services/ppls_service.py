import logging
import mysql.connector
from db.connection import get_connection
from datetime import datetime
from unidecode import unidecode
from services.seguimiento_service import SeguimientoService

logger = logging.getLogger(__name__)

_PPL_SELECT = """
    SELECT p.id_ppl, p.nombre, p.cedula, p.delito, p.fecha_captura, p.hora_captura,
           p.ubicacion_actual, p.estado, p.estado_salud, p.comportamiento,
           p.custodio_id, p.observaciones,
           u.nombre AS custodio_nombre, u.rango AS custodio_rango
    FROM ppls p
    LEFT JOIN usuarios u ON p.custodio_id = u.id_usuario
"""


def _normalize_row(row):
    """Formatea fechas en un diccionario de fila MySQL."""
    if row.get('fecha_captura') and isinstance(row['fecha_captura'], datetime):
        row['fecha_captura'] = row['fecha_captura'].strftime('%Y-%m-%d')
    return row


def _build_search_clause(search_term):
    if search_term and search_term.strip():
        return (
            " WHERE LOWER(p.nombre) LIKE %(search)s OR LOWER(p.delito) LIKE %(search)s OR p.cedula LIKE %(search)s",
            {'search': f"%{search_term.lower().strip()}%"}
        )
    return ("", {})


def get_all_ppls(search_term=''):
    """Obtiene todos los PPLs con busqueda opcional."""
    connection = None
    cursor = None
    try:
        connection = get_connection()
        cursor = connection.cursor(dictionary=True)
        where_clause, params = _build_search_clause(search_term)
        cursor.execute(_PPL_SELECT + where_clause + " ORDER BY p.fecha_captura DESC, p.hora_captura DESC", params)
        return [_normalize_row(row) for row in cursor.fetchall()]
    except mysql.connector.Error as e:
        logger.error("Error al obtener PPLs: %s", e)
        raise Exception(f"Error de base de datos: {e}")
    finally:
        if cursor: cursor.close()
        if connection: connection.close()


def get_all_ppls_paginated(search_term='', page=1, limit=10):
    """Obtiene PPLs con paginacion y busqueda."""
    connection = None
    cursor = None
    try:
        connection = get_connection()
        cursor = connection.cursor(dictionary=True)
        where_clause, params = _build_search_clause(search_term)

        cursor.execute(f"SELECT COUNT(*) AS total FROM ppls p {where_clause}", params)
        total = cursor.fetchone()['total']

        offset = (page - 1) * limit
        params['limit'] = limit
        params['offset'] = offset

        cursor.execute(
            _PPL_SELECT + where_clause +
            " ORDER BY p.fecha_captura DESC, p.hora_captura DESC LIMIT %(limit)s OFFSET %(offset)s",
            params
        )
        data = [_normalize_row(row) for row in cursor.fetchall()]
        return {'data': data, 'total': total}

    except mysql.connector.Error as e:
        logger.error("Error al obtener PPLs paginados: %s", e)
        raise
    finally:
        if cursor: cursor.close()
        if connection: connection.close()


def get_ppl_by_id(ppl_id):
    """Obtiene un unico PPL por su ID."""
    connection = None
    cursor = None
    try:
        connection = get_connection()
        cursor = connection.cursor(dictionary=True)
        cursor.execute(_PPL_SELECT + " WHERE p.id_ppl = %(id)s", {'id': ppl_id})
        row = cursor.fetchone()
        return _normalize_row(row) if row else None
    except mysql.connector.Error as e:
        logger.error("Error al obtener PPL %s: %s", ppl_id, e)
        raise
    finally:
        if cursor: cursor.close()
        if connection: connection.close()


def create_ppl(data):
    """Crea un nuevo PPL en la base de datos."""
    connection = None
    cursor = None
    try:
        connection = get_connection()
        cursor = connection.cursor()

        now = datetime.now()
        hora_captura = data.get('hora_captura', now.strftime('%H:%M'))
        fecha_captura = data.get('fecha_captura', now.strftime('%Y-%m-%d'))

        observaciones = (data.get('observaciones') or '').strip() or 'N/A'

        cursor.execute("""
            INSERT INTO ppls (nombre, cedula, delito, ubicacion_actual, estado, comportamiento,
                              custodio_id, observaciones, fecha_captura, hora_captura)
            VALUES (%(nombre)s, %(cedula)s, %(delito)s, %(ubicacion_actual)s, %(estado)s,
                    %(comportamiento)s, %(custodio_id)s, %(observaciones)s, %(fecha_captura)s, %(hora_captura)s)
        """, {
            'nombre':          unidecode(data['nombre']) if data.get('nombre') else None,
            'cedula':          data.get('cedula'),
            'delito':          unidecode(data['delito']) if data.get('delito') else None,
            'ubicacion_actual': unidecode(data['ubicacion_actual']) if data.get('ubicacion_actual') else None,
            'estado':          unidecode(data.get('estado') or 'RETENIDO'),
            'comportamiento':  unidecode(data['comportamiento']) if data.get('comportamiento') else None,
            'custodio_id':     data.get('custodio_id'),
            'observaciones':   unidecode(observaciones),
            'fecha_captura':   fecha_captura,
            'hora_captura':    hora_captura,
        })
        new_ppl_id = cursor.lastrowid
        connection.commit()
        return {**data, 'id_ppl': new_ppl_id}

    except mysql.connector.IntegrityError as e:
        if connection: connection.rollback()
        raise ValueError(f"Error de integridad: {e}")
    except mysql.connector.Error as e:
        if connection: connection.rollback()
        raise Exception(f"Error en la base de datos: {e}")
    except Exception as e:
        if connection: connection.rollback()
        raise
    finally:
        if cursor: cursor.close()
        if connection: connection.close()


def update_ppl(ppl_id, data):
    """Actualiza un PPL existente y registra eventos de seguimiento."""
    connection = None
    cursor = None
    try:
        connection = get_connection()
        cursor = connection.cursor()

        current_ppl = get_ppl_by_id(ppl_id)
        if not current_ppl:
            raise ValueError("El PPL no fue encontrado.")

        allowed_fields = ['nombre', 'cedula', 'delito', 'estado', 'fecha_captura',
                          'hora_captura', 'ubicacion_actual', 'comportamiento',
                          'custodio_id', 'observaciones']

        update_fields = []
        params = {'id_ppl': ppl_id}

        for field in allowed_fields:
            if field in data:
                params[field] = unidecode(data[field]) if isinstance(data[field], str) else data[field]
                update_fields.append(f"{field} = %({field})s")

        if not update_fields:
            return {"message": "No se proporcionaron campos para actualizar."}

        cursor.execute(
            f"UPDATE ppls SET {', '.join(update_fields)} WHERE id_ppl = %(id_ppl)s",
            params
        )

        # Registrar cambios en seguimiento
        now = datetime.now()
        hora_evento = now.strftime('%H:%M:%S')
        fecha_evento = now.strftime('%Y-%m-%d')

        new_estado = data.get('estado', current_ppl.get('estado'))
        old_estado = current_ppl.get('estado')
        if new_estado != old_estado:
            tipo = 'Juridico' if new_estado in ('Visita de abogado', 'Traslado a audiencia') else 'Medico'
            SeguimientoService.add_seguimiento({
                'ppl_id': ppl_id, 'fecha_evento': fecha_evento, 'hora_evento': hora_evento,
                'tipo_evento': tipo,
                'titulo': f'Cambio de Estado: {new_estado}',
                'descripcion': f'Estado cambio de "{old_estado}" a "{new_estado}".'
            })

        new_comp = data.get('comportamiento', current_ppl.get('comportamiento'))
        old_comp = current_ppl.get('comportamiento')
        if new_comp != old_comp:
            SeguimientoService.add_seguimiento({
                'ppl_id': ppl_id, 'fecha_evento': fecha_evento, 'hora_evento': hora_evento,
                'tipo_evento': 'Conducta',
                'titulo': f'Cambio de Comportamiento: {new_comp}',
                'descripcion': f'Comportamiento cambio de "{old_comp}" a "{new_comp}".'
            })
            if new_comp == 'Malo':
                SeguimientoService.add_seguimiento({
                    'ppl_id': ppl_id, 'fecha_evento': fecha_evento, 'hora_evento': hora_evento,
                    'tipo_evento': 'Alerta', 'titulo': 'Alerta de Comportamiento',
                    'descripcion': 'Comportamiento "Malo". Traslado solicitado automaticamente.'
                })
                cursor.execute("""
                    INSERT INTO traslados (ppl_id, tipo_destino, destino, motivo, fecha_traslado)
                    VALUES (%(ppl_id)s, 'Traslado', 'Pendiente de asignacion',
                            'Comportamiento "Malo". Traslado automatico.', %(fecha)s)
                """, {'ppl_id': ppl_id, 'fecha': fecha_evento})

        connection.commit()
        return {**data, 'id_ppl': ppl_id}

    except mysql.connector.Error as e:
        if connection: connection.rollback()
        logger.error("Error al actualizar PPL %s: %s", ppl_id, e)
        raise
    finally:
        if cursor: cursor.close()
        if connection: connection.close()


def delete_ppl(ppl_id):
    """Elimina un PPL y sus registros asociados transaccionalmente."""
    connection = None
    cursor = None
    try:
        connection = get_connection()
        cursor = connection.cursor()
        cursor.execute("DELETE FROM seguimiento WHERE ppl_id = %(id)s", {'id': ppl_id})
        cursor.execute("DELETE FROM traslados WHERE ppl_id = %(id)s", {'id': ppl_id})
        cursor.execute("DELETE FROM ppls WHERE id_ppl = %(id)s", {'id': ppl_id})
        if cursor.rowcount == 0:
            connection.rollback()
            raise ValueError("El PPL no fue encontrado.")
        connection.commit()
    except mysql.connector.Error as e:
        if connection: connection.rollback()
        logger.error("Error al eliminar PPL %s: %s", ppl_id, e)
        raise Exception(f"Error de base de datos al eliminar PPL: {e}")
    except Exception as e:
        if connection: connection.rollback()
        raise
    finally:
        if cursor: cursor.close()
        if connection: connection.close()


def get_medical_alerts():
    connection = None
    cursor = None
    try:
        connection = get_connection()
        cursor = connection.cursor(dictionary=True)
        cursor.execute("""
            SELECT id_ppl, nombre, cedula, ubicacion_actual, estado_salud
            FROM ppls WHERE estado_salud IN ('Regular', 'Malo')
            ORDER BY FIELD(estado_salud, 'Malo', 'Regular'), nombre
        """)
        return cursor.fetchall()
    finally:
        if cursor: cursor.close()
        if connection: connection.close()


def get_legal_alerts():
    connection = None
    cursor = None
    try:
        connection = get_connection()
        cursor = connection.cursor(dictionary=True)
        cursor.execute("""
            SELECT id_ppl, nombre, cedula, ubicacion_actual, estado
            FROM ppls WHERE estado NOT IN ('RETENIDO', 'LIBERADO')
            ORDER BY nombre
        """)
        return cursor.fetchall()
    finally:
        if cursor: cursor.close()
        if connection: connection.close()


def get_conduct_alerts():
    connection = None
    cursor = None
    try:
        connection = get_connection()
        cursor = connection.cursor(dictionary=True)
        cursor.execute("""
            SELECT id_ppl, nombre, cedula, ubicacion_actual, comportamiento
            FROM ppls WHERE comportamiento IN ('Regular', 'Malo')
            ORDER BY FIELD(comportamiento, 'Malo', 'Regular'), nombre
        """)
        return cursor.fetchall()
    finally:
        if cursor: cursor.close()
        if connection: connection.close()


def check_ppl_by_cedula(cedula):
    """Verifica si un PPL existe por su cedula."""
    connection = None
    cursor = None
    try:
        connection = get_connection()
        cursor = connection.cursor(dictionary=True)
        cursor.execute("""
            SELECT id_ppl, nombre, cedula, delito, ubicacion_actual, estado,
                   estado_salud, comportamiento, fecha_captura, hora_captura, observaciones
            FROM ppls WHERE cedula = %(cedula)s
        """, {'cedula': cedula})
        row = cursor.fetchone()
        return _normalize_row(row) if row else None
    except mysql.connector.Error as e:
        logger.error("Error al verificar PPL por cedula: %s", e)
        raise
    finally:
        if cursor: cursor.close()
        if connection: connection.close()
