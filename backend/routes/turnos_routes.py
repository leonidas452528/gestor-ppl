from flask import Blueprint, jsonify
from db.connection import get_connection # Usar get_connection para consistencia
import mysql.connector

turnos_bp = Blueprint('turnos_bp', __name__)

@turnos_bp.route('/turnos', methods=['GET'])
def get_turnos():
    connection = None # Cambiado de db a connection
    cursor = None
    try:
        connection = get_connection() # Cambiado de get_db() a get_connection()
        cursor = connection.cursor()
        cursor.execute("SELECT id_turno, nombre_turno, descripcion, hora_inicio, hora_fin FROM turnos")
        turnos = cursor.fetchall()
        return jsonify([{
            "id_turno": t[0],
            "nombre_turno": t[1],
            "descripcion": t[2],
            "hora_inicio": str(t[3]),
            "hora_fin": str(t[4])
        } for t in turnos])
    except mysql.connector.Error as e:
        return jsonify({"error": str(e)}), 500
    finally:
        if cursor:
            cursor.close()
        if connection:
            connection.close()