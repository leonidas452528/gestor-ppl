import logging
import mysql.connector
from flask import Blueprint, request, jsonify, send_file, session
from datetime import datetime
import io
import openpyxl
from openpyxl.styles import Font, Alignment, PatternFill, Border, Side
from utils.decorators import login_required, role_required
from db.connection import get_connection

logger = logging.getLogger(__name__)
minuta_bp = Blueprint('minuta_bp', __name__)


@minuta_bp.route('/minutas', methods=['POST'])
@login_required
def crear_minuta():
    """Crea una nueva entrada en la minuta de poblacion."""
    data = request.get_json()
    id_uniformado = data.get('id_uniformado')
    descripcion   = data.get('descripcion')
    turno_id      = data.get('turno_id')
    id_firmado_por = data.get('id_firmado_por')

    if not id_uniformado or not descripcion:
        return jsonify({'error': 'Los campos id_uniformado y descripcion son obligatorios.'}), 400

    connection = None
    cursor = None
    try:
        connection = get_connection()
        cursor = connection.cursor()
        cursor.execute("""
            INSERT INTO minuta_poblacion (id_uniformado, descripcion, turno_id, id_firmado_por)
            VALUES (%(id_uniformado)s, %(descripcion)s, %(turno_id)s, %(id_firmado_por)s)
        """, {
            'id_uniformado':  id_uniformado,
            'descripcion':    descripcion,
            'turno_id':       turno_id,
            'id_firmado_por': id_firmado_por,
        })
        inserted_id = cursor.lastrowid
        connection.commit()
        return jsonify({'message': 'Entrada de minuta creada exitosamente.', 'id_minuta': inserted_id}), 201

    except mysql.connector.Error as e:
        logger.error("Error al insertar en la minuta: %s", e)
        return jsonify({'error': 'Error interno del servidor al crear la entrada de minuta.'}), 500
    finally:
        if cursor: cursor.close()
        if connection: connection.close()


@minuta_bp.route('/minutas', methods=['GET'])
@login_required
def obtener_minutas():
    """Obtiene todas las entradas de la minuta."""
    connection = None
    cursor = None
    try:
        connection = get_connection()
        cursor = connection.cursor(dictionary=True)
        cursor.execute("""
            SELECT
                m.id_minuta,
                m.fecha_hora,
                m.descripcion,
                m.estado,
                m.turno_id,
                m.id_uniformado,
                t.nombre_turno,
                u.nombre   AS nombre_uniformado,
                u.apellido AS apellido_uniformado,
                u.rango    AS rango_uniformado,
                u.placa    AS placa_uniformado,
                m.id_firmado_por
            FROM minuta_poblacion m
            JOIN usuarios u ON m.id_uniformado = u.id_usuario
            LEFT JOIN turnos t ON m.turno_id = t.id_turno
            ORDER BY m.fecha_hora DESC
        """)
        rows = cursor.fetchall()
        minutas = []
        for minuta in rows:
            # Normalizar fecha
            fecha_hora = minuta.pop('fecha_hora', None)
            minuta['datetime'] = fecha_hora.isoformat() if fecha_hora else None

            # Componer nombre
            minuta['nombre'] = " ".join(
                v for v in [minuta.pop('nombre_uniformado', None), minuta.pop('apellido_uniformado', None)] if v
            ).strip()

            minuta['placa']  = minuta.pop('placa_uniformado', None)
            minuta['rango']  = minuta.pop('rango_uniformado', None)
            minuta['isSignature'] = False
            minutas.append(minuta)

        return jsonify({"ok": True, "data": minutas}), 200

    except mysql.connector.Error as e:
        logger.error("Error al obtener las minutas: %s", e)
        return jsonify({'ok': False, 'error': 'Error interno del servidor al obtener las minutas.'}), 500
    finally:
        if cursor: cursor.close()
        if connection: connection.close()


@minuta_bp.route('/minutas/exportar-excel', methods=['GET'])
@login_required
def exportar_minuta_excel():
    """Exporta todas las minutas a un archivo Excel."""
    connection = None
    cursor = None
    try:
        connection = get_connection()
        cursor = connection.cursor(dictionary=True)
        cursor.execute("""
            SELECT
                m.id_minuta, m.fecha_hora, m.descripcion, m.estado,
                t.nombre_turno,
                CONCAT(u.nombre, ' ', IFNULL(u.apellido, '')) AS nombre_uniformado,
                u.rango AS rango_uniformado,
                u.placa AS placa_uniformado
            FROM minuta_poblacion m
            JOIN usuarios u ON m.id_uniformado = u.id_usuario
            LEFT JOIN turnos t ON m.turno_id = t.id_turno
            ORDER BY m.fecha_hora ASC
        """)
        minutas = cursor.fetchall()
        for m in minutas:
            if m.get('fecha_hora') and hasattr(m['fecha_hora'], 'strftime'):
                m['fecha_hora'] = m['fecha_hora'].strftime('%Y-%m-%d %H:%M:%S')

        wb = openpyxl.Workbook()
        ws = wb.active
        ws.title = "Minuta de Poblacion"

        header_fill  = PatternFill(start_color="366092", end_color="366092", fill_type="solid")
        header_font  = Font(bold=True, color="FFFFFF", size=12)
        border_style = Border(
            left=Side(style='thin'), right=Side(style='thin'),
            top=Side(style='thin'),  bottom=Side(style='thin')
        )
        headers = ['ID', 'Fecha/Hora', 'Uniformado', 'Rango', 'Placa', 'Turno', 'Descripcion', 'Estado']
        for col_num, header in enumerate(headers, 1):
            cell = ws.cell(row=1, column=col_num, value=header)
            cell.fill = header_fill
            cell.font = header_font
            cell.alignment = Alignment(horizontal='center', vertical='center')
            cell.border = border_style

        for row_num, m in enumerate(minutas, 2):
            ws.cell(row=row_num, column=1, value=m.get('id_minuta', ''))
            ws.cell(row=row_num, column=2, value=m.get('fecha_hora', ''))
            ws.cell(row=row_num, column=3, value=m.get('nombre_uniformado', ''))
            ws.cell(row=row_num, column=4, value=m.get('rango_uniformado', ''))
            ws.cell(row=row_num, column=5, value=m.get('placa_uniformado', ''))
            ws.cell(row=row_num, column=6, value=m.get('nombre_turno', 'N/A'))
            ws.cell(row=row_num, column=7, value=m.get('descripcion', ''))
            ws.cell(row=row_num, column=8, value=m.get('estado', ''))
            for col_num in range(1, len(headers) + 1):
                ws.cell(row=row_num, column=col_num).border = border_style

        for col, width in zip('ABCDEFGH', [8, 20, 25, 15, 12, 15, 60, 12]):
            ws.column_dimensions[col].width = width

        output = io.BytesIO()
        wb.save(output)
        output.seek(0)
        filename = f'minuta_poblacion_{datetime.now().strftime("%Y%m%d_%H%M%S")}.xlsx'

        return send_file(
            output,
            mimetype='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            as_attachment=True,
            download_name=filename
        )
    except Exception as e:
        logger.error("Error al exportar minuta a Excel: %s", e)
        return jsonify({'ok': False, 'error': 'Error al exportar'}), 500
    finally:
        if cursor: cursor.close()
        if connection: connection.close()


@minuta_bp.route('/minutas/cerrar', methods=['POST'])
@login_required
@role_required(['oficial', 'sala_sieps'])
def cerrar_minuta():
    """Cierra la minuta añadiendo un mensaje automatico de cierre."""
    connection = None
    cursor = None
    try:
        user_id = session.get('usuario_id')
        if not user_id:
            return jsonify({'ok': False, 'error': 'Usuario no identificado'}), 401

        connection = get_connection()
        cursor = connection.cursor(dictionary=True)
        cursor.execute("""
            SELECT nombre, apellido, rango, placa FROM usuarios WHERE id_usuario = %(user_id)s
        """, {'user_id': user_id})
        user_data = cursor.fetchone()
        if not user_data:
            return jsonify({'ok': False, 'error': 'Usuario no encontrado'}), 404

        nombre_completo = f"{user_data['nombre']} {user_data['apellido'] or ''}".strip()
        ahora = datetime.now()
        mensaje_cierre = (
            f"El uniformado con numero de placa {user_data['placa'] or 'N/A'}, "
            f"con rango {user_data['rango'] or 'N/A'} ({nombre_completo}) "
            f"hizo el cierre de minuta a la hora {ahora.strftime('%H:%M:%S')} "
            f"y fecha {ahora.strftime('%d/%m/%Y')}."
        )

        cursor.execute("""
            INSERT INTO minuta_poblacion (id_uniformado, descripcion, id_firmado_por)
            VALUES (%(id_uniformado)s, %(descripcion)s, %(id_firmado_por)s)
        """, {
            'id_uniformado': user_id,
            'descripcion':   mensaje_cierre,
            'id_firmado_por': user_id
        })
        inserted_id = cursor.lastrowid
        connection.commit()

        return jsonify({'ok': True, 'message': 'Minuta cerrada exitosamente', 'id_minuta': inserted_id}), 201

    except mysql.connector.Error as e:
        logger.error("Error al cerrar minuta: %s", e)
        return jsonify({'ok': False, 'error': 'Error interno del servidor al cerrar la minuta.'}), 500
    finally:
        if cursor: cursor.close()
        if connection: connection.close()
