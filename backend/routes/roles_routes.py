from flask import Blueprint, jsonify
from db.connection import get_connection # Usar get_connection para consistencia
import mysql.connector

roles_bp = Blueprint('roles_bp', __name__)

@roles_bp.route('/roles', methods=['GET'])
def get_roles():
    connection = None # Cambiado de db a connection
    cursor = None
    try:
        connection = get_connection() # Cambiado de get_db() a get_connection()
        cursor = connection.cursor()
        cursor.execute("SELECT id_rol, nombre_rol, descripcion FROM roles")
        roles = cursor.fetchall()
        return jsonify([{"id_rol": r[0], "nombre": r[1], "descripcion": r[2]} for r in roles])
    except mysql.connector.Error as e:
        return jsonify({"error": str(e)}), 500
    finally:
        if cursor:
            cursor.close()
        if connection: # Asegurarse de cerrar la conexion
            connection.close()