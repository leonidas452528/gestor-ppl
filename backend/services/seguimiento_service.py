import logging
import mysql.connector
from db.connection import get_connection
from datetime import datetime

logger = logging.getLogger(__name__)


class SeguimientoService:

    @staticmethod
    def get_seguimiento_by_ppl_id(ppl_id):
        connection = None
        cursor = None
        try:
            connection = get_connection()
            cursor = connection.cursor(dictionary=True)
            cursor.execute("""
                SELECT * FROM seguimiento
                WHERE ppl_id = %(ppl_id)s
                ORDER BY fecha_evento DESC, hora_evento DESC
            """, {"ppl_id": ppl_id})

            eventos = cursor.fetchall()
            for e in eventos:
                if isinstance(e.get('fecha_evento'), datetime):
                    e['fecha_evento'] = e['fecha_evento'].strftime('%Y-%m-%d')
            return eventos

        except mysql.connector.Error as e:
            logger.error("Error al obtener seguimiento PPL %s: %s", ppl_id, e)
            raise
        finally:
            if cursor: cursor.close()
            if connection: connection.close()

    @staticmethod
    def add_seguimiento(data):
        connection = None
        cursor = None
        try:
            connection = get_connection()
            cursor = connection.cursor()

            fecha_evento = data.get('fecha_evento', datetime.now().strftime('%Y-%m-%d'))
            hora_evento  = data.get('hora_evento',  datetime.now().strftime('%H:%M:%S'))

            cursor.execute("""
                INSERT INTO seguimiento (ppl_id, tipo_evento, titulo, descripcion, fecha_evento, hora_evento)
                VALUES (%(ppl_id)s, %(tipo_evento)s, %(titulo)s, %(descripcion)s, %(fecha_evento)s, %(hora_evento)s)
            """, {
                'ppl_id':      data.get('ppl_id'),
                'tipo_evento': data.get('tipo_evento'),
                'titulo':      data.get('titulo'),
                'descripcion': data.get('descripcion'),
                'fecha_evento': fecha_evento,
                'hora_evento':  hora_evento,
            })
            connection.commit()
            return {"message": "Evento de seguimiento agregado exitosamente"}

        except mysql.connector.Error as e:
            if connection: connection.rollback()
            logger.error("Error al agregar seguimiento: %s", e)
            raise
        finally:
            if cursor: cursor.close()
            if connection: connection.close()
