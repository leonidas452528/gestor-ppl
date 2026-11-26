import logging
import mysql.connector
from flask import Blueprint, jsonify
from utils.decorators import login_required, role_required
from db.connection import get_connection

logger = logging.getLogger(__name__)
admin_bp = Blueprint('admin_bp', __name__)


@admin_bp.before_request
@login_required
@role_required(['oficial', 'sala_sieps'])
def before_request():
    pass


@admin_bp.route('/admin/diagnose', methods=['GET'])
def diagnose():
    """Endpoint de diagnostico de conexion a MySQL."""
    connection = None
    cursor = None
    try:
        connection = get_connection()
        cursor = connection.cursor()
        cursor.execute("SELECT VERSION()")
        db_version = cursor.fetchone()[0]
        return jsonify({
            "ok": True,
            "data": {
                "status": "Servicio operativo",
                "database_connection": "Exitosa",
                "mysql_version": db_version
            }
        }), 200
    except mysql.connector.Error as e:
        logger.error("Diagnostico fallido: %s", e)
        return jsonify({"ok": False, "error": "Fallo la conexion a la base de datos"}), 500
    finally:
        if cursor: cursor.close()
        if connection: connection.close()
