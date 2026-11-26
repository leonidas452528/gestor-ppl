import logging
from flask import Blueprint, request, jsonify, send_file, session
from services import ppls_service
from utils.decorators import login_required, role_required
from utils.bitacora import registrar_actividad
from datetime import datetime
import io
import openpyxl
from openpyxl.styles import Font, Alignment, PatternFill, Border, Side

logger = logging.getLogger(__name__)

ppls_bp = Blueprint('ppls_bp', __name__)

@ppls_bp.route('/ppls', methods=['GET'])
@login_required
def get_ppls():
    """Obtiene PPLs con paginación y búsqueda."""
    search_term = request.args.get('search', '')
    page = request.args.get('page', None, type=int)
    limit = request.args.get('limit', None, type=int)
    try:
        if page and limit:
            result = ppls_service.get_all_ppls_paginated(search_term, page, limit)
            return jsonify({"ok": True, "data": result['data'], "total": result['total']}), 200
        else:
            ppls = ppls_service.get_all_ppls(search_term)
            return jsonify({"ok": True, "data": ppls}), 200
    except Exception as e:
        logger.error("Error al obtener PPLs: %s", e)
        return jsonify({"ok": False, "error": str(e)}), 500

@ppls_bp.route('/ppls/<int:ppl_id>', methods=['GET'])
@login_required
def get_ppl(ppl_id):
    """Obtiene un PPL por su ID."""
    try:
        ppl = ppls_service.get_ppl_by_id(ppl_id)
        if ppl:
            return jsonify({"ok": True, "data": ppl}), 200
        else:
            return jsonify({"ok": False, "error": "PPL no encontrado"}), 404
    except Exception as e:
        return jsonify({"ok": False, "error": str(e)}), 500

@ppls_bp.route('/ppls', methods=['POST'])
@login_required
@role_required(['oficial', 'comandante_guardia', 'sala_sieps'])
def create_ppl():
    """Crea un nuevo PPL."""
    data = request.get_json()
    required_fields = ['nombre', 'cedula', 'delito', 'ubicacion_actual']

    missing_fields = [field for field in required_fields if field not in data or not data[field]]
    if missing_fields:
        return jsonify({"ok": False, "error": f"Faltan campos obligatorios: {', '.join(missing_fields)}"}), 400

    try:
        new_ppl = ppls_service.create_ppl(data)

        registrar_actividad(
            id_usuario=session.get('usuario_id'),
            accion=f"Registro de PPL: {data.get('nombre')} (Cedula: {data.get('cedula')})",
            ip_origen=request.remote_addr
        )

        return jsonify({"ok": True, "data": new_ppl, "id_ppl": new_ppl.get('id_ppl')}), 201
    except ValueError as e:
        return jsonify({"ok": False, "error": str(e)}), 400
    except Exception as e:
        logger.error("Error al crear PPL: %s", e)
        return jsonify({"ok": False, "error": "Error interno del servidor"}), 500

@ppls_bp.route('/ppls/<int:ppl_id>', methods=['PUT'])
@login_required
@role_required(['oficial','comandante_guardia', 'sala_sieps'])
def update_ppl(ppl_id):
    """Actualiza un PPL existente."""
    data = request.get_json()
    if not data:
        return jsonify({"ok": False, "error": "No se enviaron datos para actualizar"}), 400

    try:
        updated_ppl = ppls_service.update_ppl(ppl_id, data)

        registrar_actividad(
            id_usuario=session.get('usuario_id'),
            accion=f"Actualizacion de PPL ID: {ppl_id}",
            ip_origen=request.remote_addr
        )

        return jsonify({"ok": True, "data": updated_ppl}), 200
    except ValueError as e:
        return jsonify({"ok": False, "error": str(e)}), 404
    except Exception as e:
        logger.error("Error al actualizar PPL %s: %s", ppl_id, e)
        return jsonify({"ok": False, "error": "Error interno del servidor"}), 500

@ppls_bp.route('/ppls/medical-alerts', methods=['GET'])
@login_required
def get_medical_alerts_route():
    """Obtiene PPLs con estado de salud 'Regular' o 'Malo'."""
    try:
        alerts = ppls_service.get_medical_alerts()
        return jsonify({"ok": True, "data": alerts}), 200
    except Exception as e:
        return jsonify({"ok": False, "error": str(e)}), 500

@ppls_bp.route('/ppls/legal-alerts', methods=['GET'])
@login_required
def get_legal_alerts_route():
    """Obtiene PPLs con estado jurídico activo."""
    try:
        alerts = ppls_service.get_legal_alerts()
        return jsonify({"ok": True, "data": alerts}), 200
    except Exception as e:
        return jsonify({"ok": False, "error": str(e)}), 500

@ppls_bp.route('/ppls/conduct-alerts', methods=['GET'])
@login_required
def get_conduct_alerts_route():
    """Obtiene PPLs con comportamiento 'Regular' o 'Malo'."""
    try:
        alerts = ppls_service.get_conduct_alerts()
        return jsonify({"ok": True, "data": alerts}), 200
    except Exception as e:
        return jsonify({"ok": False, "error": str(e)}), 500

@ppls_bp.route('/ppls/<int:ppl_id>', methods=['DELETE'])
@login_required
@role_required(['oficial', 'comandante_guardia', 'sala_sieps'])
def delete_ppl_route(ppl_id):
    """Elimina un PPL."""
    try:
        ppls_service.delete_ppl(ppl_id)

        registrar_actividad(
            id_usuario=session.get('usuario_id'),
            accion=f"Eliminacion de PPL ID: {ppl_id}",
            ip_origen=request.remote_addr
        )

        return jsonify({"ok": True, "message": "PPL eliminado correctamente"}), 200
    except ValueError as e:
        return jsonify({"ok": False, "error": str(e)}), 404
    except Exception as e:
        logger.error("Error al eliminar PPL %s: %s", ppl_id, e)
        return jsonify({"ok": False, "error": "Error interno del servidor"}), 500

@ppls_bp.route('/ppls/check-cedula/<cedula>', methods=['GET'])
@login_required
def check_cedula(cedula):
    """Verifica si una cédula ya está registrada."""
    try:
        cedula_limpia = cedula.split(':')[0]
        ppl = ppls_service.check_ppl_by_cedula(cedula_limpia)
        if ppl:
            return jsonify({"ok": True, "exists": True, "data": ppl}), 200
        else:
            return jsonify({"ok": True, "exists": False, "data": None}), 200
    except Exception as e:
        logger.error("Error en check_cedula '%s': %s", cedula, e)
        return jsonify({"ok": False, "error": "Error interno al verificar la cédula."}), 500

@ppls_bp.route('/ppls/exportar-excel', methods=['GET'])
@login_required
def exportar_ppls_excel():
    """Exporta todos los PPLs a un archivo Excel."""
    try:
        search_term = request.args.get('search', '')
        ppls = ppls_service.get_all_ppls(search_term)

        wb = openpyxl.Workbook()
        ws = wb.active
        ws.title = "PPLs Registrados"

        header_fill = PatternFill(start_color="366092", end_color="366092", fill_type="solid")
        header_font = Font(bold=True, color="FFFFFF", size=12)
        border_style = Border(
            left=Side(style='thin'), right=Side(style='thin'),
            top=Side(style='thin'), bottom=Side(style='thin')
        )

        headers = ['ID', 'Nombre', 'Cédula', 'Delito', 'Ubicación Actual', 'Estado',
                   'Estado Salud', 'Comportamiento', 'Fecha Captura', 'Hora Captura',
                   'Custodio', 'Observaciones']
        for col_num, header in enumerate(headers, 1):
            cell = ws.cell(row=1, column=col_num, value=header)
            cell.fill = header_fill
            cell.font = header_font
            cell.alignment = Alignment(horizontal='center', vertical='center')
            cell.border = border_style

        for row_num, ppl in enumerate(ppls, 2):
            ws.cell(row=row_num, column=1, value=ppl.get('id_ppl', ''))
            ws.cell(row=row_num, column=2, value=ppl.get('nombre', ''))
            ws.cell(row=row_num, column=3, value=ppl.get('cedula', ''))
            ws.cell(row=row_num, column=4, value=ppl.get('delito', ''))
            ws.cell(row=row_num, column=5, value=ppl.get('ubicacion_actual', ''))
            ws.cell(row=row_num, column=6, value=ppl.get('estado', ''))
            ws.cell(row=row_num, column=7, value=ppl.get('estado_salud', ''))
            ws.cell(row=row_num, column=8, value=ppl.get('comportamiento', ''))
            ws.cell(row=row_num, column=9, value=ppl.get('fecha_captura', ''))
            ws.cell(row=row_num, column=10, value=ppl.get('hora_captura', ''))
            ws.cell(row=row_num, column=11, value=ppl.get('custodio_nombre', 'N/A'))
            ws.cell(row=row_num, column=12, value=ppl.get('observaciones', 'N/A'))

            for col_num in range(1, len(headers) + 1):
                ws.cell(row=row_num, column=col_num).border = border_style

        column_widths = [8, 25, 15, 20, 30, 20, 15, 15, 15, 12, 20, 40]
        for col_num, width in enumerate(column_widths, 1):
            ws.column_dimensions[openpyxl.utils.get_column_letter(col_num)].width = width

        output = io.BytesIO()
        wb.save(output)
        output.seek(0)

        fecha_actual = datetime.now().strftime('%Y%m%d_%H%M%S')
        filename = f'ppls_registrados_{fecha_actual}.xlsx'

        return send_file(
            output,
            mimetype='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            as_attachment=True,
            download_name=filename
        )

    except Exception as e:
        logger.error("Error al exportar PPLs a Excel: %s", e)
        return jsonify({'ok': False, 'error': 'Error al exportar'}), 500
