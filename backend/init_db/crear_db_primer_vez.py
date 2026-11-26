"""
Script de inicializacion de la base de datos MySQL para GestorPPL.
Alternativa al uso de phpMyAdmin.

Uso:
    python crear_db_primer_vez.py          # Crear BD desde cero
    python crear_db_primer_vez.py --reset  # Borrar y recrear todas las tablas
"""
import mysql.connector
import sys
from pathlib import Path

# ============================================
# CONFIGURACION (ajustar si XAMPP usa otra clave)
# ============================================
DB_HOST = "localhost"
DB_PORT = 3306
DB_USER = "root"
DB_PASSWORD = ""       # XAMPP por defecto no tiene password
DB_NAME = "gestion_ppls"
SQL_FILE = Path(__file__).parent / "create_gestion_ppls.sql"


def get_admin_conn():
    """Conexion administrativa sin seleccionar una BD."""
    return mysql.connector.connect(
        host=DB_HOST, port=DB_PORT,
        user=DB_USER, password=DB_PASSWORD,
        charset='utf8mb4'
    )


def drop_and_create_db(conn):
    """Elimina y recrea la base de datos."""
    cursor = conn.cursor()
    cursor.execute(f"DROP DATABASE IF EXISTS {DB_NAME}")
    cursor.execute(f"CREATE DATABASE {DB_NAME} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci")
    cursor.close()
    print(f"Base de datos '{DB_NAME}' recreada.")


def ejecutar_sql_script(conn):
    """Ejecuta el script SQL separando cada statement correctamente."""
    with open(SQL_FILE, "r", encoding="utf-8") as f:
        sql_script = f.read()

    cursor = conn.cursor()

    # Separar statements por ';' pero preservar los bloques de procedure
    statements = []
    current = []
    in_procedure = False

    for line in sql_script.splitlines():
        stripped = line.strip()

        # Detectar inicio/fin de bloque PROCEDURE
        if 'CREATE PROCEDURE' in stripped.upper():
            in_procedure = True
        if in_procedure and stripped == 'END;':
            current.append(line)
            statements.append('\n'.join(current).strip())
            current = []
            in_procedure = False
            continue

        if in_procedure:
            current.append(line)
            continue

        # Ignorar comentarios y lineas vacias
        if stripped.startswith('--') or stripped == '':
            continue

        current.append(line)

        if stripped.endswith(';'):
            stmt = '\n'.join(current).strip().rstrip(';')
            if stmt:
                statements.append(stmt)
            current = []

    # Ejecutar cada statement
    ok = 0
    errors = 0
    for stmt in statements:
        if not stmt.strip():
            continue
        try:
            # Para procedimientos almacenados usar multi=False
            cursor.execute(stmt)
            conn.commit()
            ok += 1
            print(f"  OK: {stmt[:70].replace(chr(10), ' ')}...")
        except mysql.connector.Error as e:
            errors += 1
            print(f"  AVISO ({e.errno}): {e.msg[:80]} → {stmt[:60].replace(chr(10), ' ')}...")

    cursor.close()
    print(f"\nResultado: {ok} statements OK, {errors} avisos.")


def main():
    reset_mode = "--reset" in sys.argv

    print("=" * 60)
    print("  GestorPPL - Inicializacion de Base de Datos MySQL")
    print("=" * 60)

    try:
        conn = get_admin_conn()
        print(f"Conectado a MySQL como '{DB_USER}'.")
    except mysql.connector.Error as e:
        print(f"ERROR al conectar: {e}")
        print("Asegurate de que XAMPP este corriendo y MySQL este activo.")
        return

    if reset_mode:
        print(f"\nModo RESET: eliminando y recreando '{DB_NAME}'...")
        drop_and_create_db(conn)
    else:
        cursor = conn.cursor()
        cursor.execute(f"CREATE DATABASE IF NOT EXISTS {DB_NAME} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci")
        cursor.close()
        print(f"Base de datos '{DB_NAME}' lista.")

    # Seleccionar la BD y ejecutar el script
    conn.database = DB_NAME
    print(f"\nEjecutando schema en '{DB_NAME}'...\n")
    ejecutar_sql_script(conn)

    conn.close()
    print("\nListo! Ahora puedes ver las tablas en phpMyAdmin.")
    print(f"URL: http://localhost/phpmyadmin  →  BD: {DB_NAME}")


if __name__ == "__main__":
    main()
