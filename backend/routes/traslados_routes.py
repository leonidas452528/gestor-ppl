import logging
from flask import Blueprint, request, jsonify, session
from services import traslados_service
from utils.decorators import login_required, role_required
from utils.bitacora import registrar_actividad
from db.connection import get_connection
from datetime import datetime

logger = logging.getLogger(__name__)

traslados_bp = Blueprint('traslados_bp', __name__)

@traslados_bp.route('/traslados/ppls-pendientes', methods=['GET'])
@login_required
def get_ppls_pendientes_traslado():
    """Obtiene los PPLs con comportamiento 'Malo' pendientes de traslado."""
    try:
        ppls = traslados_service.get_ppls_para_traslado()
        return jsonify({"ok": True, "data": ppls}), 200
    except Exception as e:
        logger.error("Error al obtener PPLs pendientes: %s", e)
        return jsonify({"ok": False, "error": "Error al obtener PPLs pendientes"}), 500

@traslados_bp.route('/traslados/autorizar', methods=['POST'])
@login_required
@role_required(['oficial', 'sala_sieps'])
def autorizar_traslado_route():
    """Autoriza un traslado de un PPL."""
    data = request.get_json()
    ppl_id = data.get('ppl_id')
    destino = data.get('destino')
    tipo_destino = data.get('tipo_destino', 'Preventivo')

    if not ppl_id or not destino:
        return jsonify({"ok": False, "error": "Faltan campos obligatorios: ppl_id, destino"}), 400

    user_id = session.get('usuario_id')
    if not user_id:
        return jsonify({"ok": False, "error": "Usuario no identificado"}), 401

    try:
        resultado = traslados_service.autorizar_traslado(ppl_id, destino, tipo_destino, user_id)

        registrar_actividad(
            id_usuario=user_id,
            accion=f"Traslado autorizado: PPL {resultado['ppl']['nombre']} hacia {destino}",
            ip_origen=request.remote_addr
        )

        # Registrar en minuta automáticamente
        try:
            fecha_actual = datetime.now()
            fecha_str = fecha_actual.strftime('%Y-%m-%d')
            hora_str = fecha_actual.strftime('%H:%M:%S')

            mensaje_minuta = (
                f"TRASLADO AUTORIZADO: El PPL {resultado['ppl']['nombre']} "
                f"(Cedula: {resultado['ppl']['cedula']}, Delito: {resultado['ppl']['delito']}) "
                f"fue autorizado para traslado a {destino} por el uniformado con numero de placa "
                f"{resultado['uniformado']['placa']}, con rango {resultado['uniformado']['rango']} "
                f"({resultado['uniformado']['nombre']} {resultado['uniformado']['apellido']}) "
                f"a la hora {hora_str} y fecha {fecha_str}."
            )

            connection = get_connection()
            cursor = connection.cursor()
            cursor.execute("""
                INSERT INTO minuta_poblacion (id_uniformado, descripcion)
                VALUES (%s, %s)
            """, (user_id, mensaje_minuta))
            connection.commit()
            cursor.close()
            connection.close()
        except Exception as e:
            logger.warning("Error al registrar traslado en minuta: %s", e)

        return jsonify({
            "ok": True,
            "message": "Traslado autorizado exitosamente",
            "data": resultado
        }), 201

    except ValueError as e:
        return jsonify({"ok": False, "error": str(e)}), 404
    except Exception as e:
        logger.error("Error al autorizar traslado: %s", e)
        return jsonify({"ok": False, "error": "Error interno del servidor"}), 500

@traslados_bp.route('/traslados', methods=['GET'])
@login_required
def get_traslados():
    """Obtiene todos los traslados registrados."""
    try:
        traslados = traslados_service.get_all_traslados()
        return jsonify({"ok": True, "data": traslados}), 200
    except Exception as e:
        logger.error("Error al obtener traslados: %s", e)
        return jsonify({"ok": False, "error": "Error al obtener traslados"}), 500
