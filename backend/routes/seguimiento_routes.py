import logging
from flask import Blueprint, request, jsonify
from services.seguimiento_service import SeguimientoService
from utils.decorators import login_required

logger = logging.getLogger(__name__)

seguimiento_bp = Blueprint('seguimiento_bp', __name__)

@seguimiento_bp.route('/seguimiento/<int:ppl_id>', methods=['GET'])
@login_required
def get_seguimiento_by_ppl_id(ppl_id):
    try:
        eventos = SeguimientoService.get_seguimiento_by_ppl_id(ppl_id)
        return jsonify(eventos), 200
    except Exception as e:
        logger.error("Error al obtener seguimiento para PPL %s: %s", ppl_id, e)
        return jsonify({'error': 'Error al obtener seguimiento'}), 500

@seguimiento_bp.route('/seguimiento', methods=['POST'])
@login_required
def add_seguimiento():
    data = request.get_json()
    if not data or not data.get('ppl_id') or not data.get('tipo_evento'):
        return jsonify({'error': 'Faltan campos obligatorios: ppl_id, tipo_evento'}), 400
    try:
        evento = SeguimientoService.add_seguimiento(data)
        return jsonify(evento), 201
    except Exception as e:
        logger.error("Error al agregar seguimiento: %s", e)
        return jsonify({'error': 'Error al registrar seguimiento'}), 400
