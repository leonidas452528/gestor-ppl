import logging
import mysql.connector
from flask import Blueprint, request, jsonify
from utils.decorators import login_required
from db.connection import get_connection

logger = logging.getLogger(__name__)
estadisticas_bp = Blueprint('estadisticas_bp', __name__)


@estadisticas_bp.route('/estadisticas/dashboard', methods=['GET'])
@login_required
def get_dashboard_stats():
    """Devuelve un agregado de estadisticas para el dashboard principal."""
    connection = None
    cursor = None
    try:
        connection = get_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute("SELECT COUNT(*) AS total FROM ppls")
        total_ppls = cursor.fetchone()['total']

        cursor.execute("""
            SELECT COUNT(*) AS total FROM traslados
            WHERE DATE_FORMAT(fecha_traslado, '%Y-%m') = DATE_FORMAT(NOW(), '%Y-%m')
        """)
        traslados_mes = cursor.fetchone()['total']

        cursor.execute("""
            SELECT ubicacion_actual, COUNT(*) AS count
            FROM ppls WHERE ubicacion_actual IS NOT NULL
            GROUP BY ubicacion_actual
        """)
        distribucion_por_centro = cursor.fetchall()

        cursor.execute("""
            SELECT COUNT(*) AS total FROM ppls
            WHERE estado LIKE '%Visita%' OR estado LIKE '%abogado%'
        """)
        visitas_hoy = cursor.fetchone()['total']

        cursor.execute("""
            SELECT COUNT(*) AS total FROM ppls
            WHERE estado_salud IN ('Regular', 'Malo') OR comportamiento IN ('Regular', 'Malo')
        """)
        alertas_activas = cursor.fetchone()['total']

        cursor.execute("""
            SELECT id_ppl, nombre, estado, fecha_captura
            FROM ppls
            WHERE estado LIKE '%audiencia%' OR estado LIKE '%Traslado%'
            ORDER BY fecha_captura DESC
            LIMIT 5
        """)
        proximas_audiencias = []
        for row in cursor.fetchall():
            proximas_audiencias.append({
                'ppl_id':   row['id_ppl'],
                'nombre':   row['nombre'],
                'audiencia': row['estado'],
                'fecha':    row['fecha_captura'].strftime('%Y-%m-%d') if row['fecha_captura'] else 'N/A'
            })

        return jsonify({
            "total_ppls":            total_ppls,
            "visitas_hoy":           visitas_hoy,
            "traslados_mes":         traslados_mes,
            "alertas_activas":       alertas_activas,
            "proximas_audiencias":   proximas_audiencias,
            "distribucion_por_centro": distribucion_por_centro
        }), 200

    except mysql.connector.Error as e:
        logger.error("Error en dashboard stats: %s", e)
        return jsonify({"ok": False, "error": "Error de base de datos"}), 500
    finally:
        if cursor: cursor.close()
        if connection: connection.close()


@estadisticas_bp.route('/estadisticas', methods=['GET'])
@login_required
def get_estadisticas():
    """Devuelve estadisticas completas."""
    connection = None
    cursor = None
    try:
        connection = get_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute("SELECT COUNT(*) AS total FROM ppls")
        total_ppls = cursor.fetchone()['total']

        cursor.execute("SELECT estado, COUNT(*) AS total FROM ppls GROUP BY estado")
        ppls_por_estado = cursor.fetchall()

        cursor.execute("""
            SELECT delito, COUNT(*) AS total FROM ppls
            WHERE delito IS NOT NULL
            GROUP BY delito ORDER BY total DESC LIMIT 10
        """)
        delitos_comunes = cursor.fetchall()

        cursor.execute("""
            SELECT ubicacion_actual, COUNT(*) AS total FROM ppls
            WHERE ubicacion_actual IS NOT NULL
            GROUP BY ubicacion_actual ORDER BY total DESC
        """)
        distribucion_ubicacion = cursor.fetchall()

        cursor.execute("SELECT estado_salud, COUNT(*) AS total FROM ppls GROUP BY estado_salud")
        ppls_por_salud = cursor.fetchall()

        cursor.execute("SELECT comportamiento, COUNT(*) AS total FROM ppls GROUP BY comportamiento")
        ppls_por_comportamiento = cursor.fetchall()

        cursor.execute("SELECT COUNT(*) AS total FROM traslados")
        total_traslados = cursor.fetchone()['total']

        cursor.execute("""
            SELECT DATE_FORMAT(fecha_traslado, '%Y-%m') AS mes, COUNT(*) AS total
            FROM traslados
            WHERE fecha_traslado >= DATE_SUB(NOW(), INTERVAL 6 MONTH)
            GROUP BY DATE_FORMAT(fecha_traslado, '%Y-%m')
            ORDER BY mes DESC
        """)
        traslados_por_mes = cursor.fetchall()

        return jsonify({"ok": True, "data": {
            "total_ppls":            total_ppls,
            "total_traslados":       total_traslados,
            "ppls_por_estado":       ppls_por_estado,
            "delitos_comunes":       delitos_comunes,
            "distribucion_ubicacion": distribucion_ubicacion,
            "ppls_por_salud":        ppls_por_salud,
            "ppls_por_comportamiento": ppls_por_comportamiento,
            "traslados_por_mes":     traslados_por_mes
        }}), 200

    except mysql.connector.Error as e:
        logger.error("Error en estadisticas: %s", e)
        return jsonify({"ok": False, "error": "Error de base de datos"}), 500
    except Exception as e:
        logger.error("Error inesperado en estadisticas: %s", e)
        return jsonify({"ok": False, "error": "Error interno"}), 500
    finally:
        if cursor: cursor.close()
        if connection: connection.close()
