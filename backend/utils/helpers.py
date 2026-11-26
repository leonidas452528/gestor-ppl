import bcrypt
import hashlib
import mysql.connector
from db.connection import get_connection

# ============================================
# HASHING DE CONTRASEÑAS (bcrypt)
# ============================================

def hash_password(plain_password):
    """Genera un hash bcrypt seguro."""
    return bcrypt.hashpw(plain_password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')


def check_password(plain_password, stored_hash):
    """
    Verifica la contraseña contra el hash almacenado.
    Soporta bcrypt (nuevo) y SHA-256 (legacy) para migracion automatica.
    """
    if not stored_hash or not plain_password:
        return False

    if stored_hash.startswith('$2b$') or stored_hash.startswith('$2a$'):
        try:
            return bcrypt.checkpw(plain_password.encode('utf-8'), stored_hash.encode('utf-8'))
        except (ValueError, TypeError):
            return False

    # Fallback SHA-256 legacy
    sha256_hash = hashlib.sha256(plain_password.encode('utf-8')).hexdigest()
    if sha256_hash == stored_hash:
        _upgrade_password_hash(stored_hash, plain_password)
        return True
    return False


def _upgrade_password_hash(old_sha256_hash, plain_password):
    """Migra un hash SHA-256 a bcrypt automaticamente."""
    connection = None
    cursor = None
    try:
        new_hash = hash_password(plain_password)
        connection = get_connection()
        cursor = connection.cursor()
        cursor.execute(
            "UPDATE usuarios SET password_hash = %(new_hash)s WHERE password_hash = %(old_hash)s",
            {'new_hash': new_hash, 'old_hash': old_sha256_hash}
        )
        connection.commit()
    except mysql.connector.Error:
        if connection:
            try: connection.rollback()
            except Exception: pass
    finally:
        if cursor: cursor.close()
        if connection: connection.close()


# ============================================
# BUSQUEDAS SEGURAS (whitelist de tablas)
# ============================================

_ALLOWED_TABLES = {
    'roles':  {'id_column': 'id_rol',   'name_column': 'nombre'},
    'turnos': {'id_column': 'id_turno', 'name_column': 'nombre_turno'},
}


def fetch_role_id(role_name):
    return _fetch_id_by_name('roles', 'id_rol', 'nombre', role_name)


def fetch_turno_id(turno_name):
    if not turno_name:
        return None
    return _fetch_id_by_name('turnos', 'id_turno', 'nombre_turno', turno_name)


def _fetch_id_by_name(table_name, id_column, name_column, name_value):
    if table_name not in _ALLOWED_TABLES:
        raise ValueError(f"Tabla no permitida: {table_name}")
    allowed = _ALLOWED_TABLES[table_name]
    if id_column != allowed['id_column'] or name_column != allowed['name_column']:
        raise ValueError(f"Columnas no permitidas para tabla {table_name}")

    connection = None
    cursor = None
    try:
        connection = get_connection()
        cursor = connection.cursor()
        cursor.execute(
            f"SELECT {id_column} FROM {table_name} WHERE {name_column} = %(name_value)s",
            {'name_value': name_value}
        )
        result = cursor.fetchone()
        return result[0] if result else None
    except mysql.connector.Error:
        return None
    finally:
        if cursor: cursor.close()
        if connection: connection.close()
