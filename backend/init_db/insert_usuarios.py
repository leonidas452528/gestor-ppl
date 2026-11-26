"""
Script para insertar usuarios de prueba en MySQL/XAMPP.
Genera hashes bcrypt reales para la contrasena '1234'.
Uso: python init_db/insert_usuarios.py
"""
import sys
import os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))

import mysql.connector
import bcrypt

# === CONFIGURACION DE CONEXION (XAMPP por defecto) ===
DB_CONFIG = {
    'host':     'localhost',
    'port':     3306,
    'database': 'gestion_ppls',
    'user':     'root',
    'password': '',
    'charset':  'utf8mb4',
}

# Contrasena de prueba para todos los usuarios
PASSWORD_PLAIN = '1234'


def generar_hash(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')


# Datos de usuarios: (nombre, apellido, cedula, rango, placa, correo, telefono, rol, turno)
# turno = None para sala_sieps
USUARIOS = [
    # ===== OFICIALES =====
    ('Jorge',     'Puentes',    '800000001', 'Teniente Coronel',       'PN-TC-0001', 'jorge.puentes@policia.gov.co',    '3108000001', 'oficial',           'T1'),
    ('Carlos',    'Arias',      '800000002', 'Teniente',               'PN-TE-0002', 'carlos.arias@policia.gov.co',     '3118000002', 'oficial',           'T2'),
    ('William',   'Ortiz',      '800000003', 'Subteniente',            'PN-ST-0003', 'william.ortiz@policia.gov.co',    '3128000003', 'oficial',           'T3'),

    # ===== TURNO 1 =====
    ('Javier',    'Morales',    '500000001', 'Subintendente',          'PN-T1-0001', 'javier.morales@policia.gov.co',   '3105000001', 'comandante_guardia','T1'),
    ('Mateo',     'Ramirez',    '500000002', 'Patrullero',             'PN-T1-0002', 'mateo.ramirez@policia.gov.co',    '3105000002', 'custodio',          'T1'),
    ('Luis',      'Gomez',      '500000003', 'Auxiliar de policia',    'PN-T1-0003', 'luis.gomez@policia.gov.co',       '3105000003', 'centinela',         'T1'),
    ('Maria',     'Fernandez',  '500000004', 'Patrullero',             'PN-T1-0004', 'maria.fernandez@policia.gov.co',  '3105000004', 'suboficial',        'T1'),
    ('Carlos',    'Rodriguez',  '500000005', 'Patrullero',             'PN-T1-0005', 'carlos.rodriguez@policia.gov.co', '3105000005', 'suboficial',        'T1'),
    ('Andres',    'Torres',     '500000006', 'Intendente',             'PN-T1-0006', 'andres.torres@policia.gov.co',    '3105000006', 'suboficial',        'T1'),
    ('Diego',     'Sanchez',    '500000007', 'Intendente jefe',        'PN-T1-0007', 'diego.sanchez@policia.gov.co',    '3105000007', 'suboficial',        'T1'),
    ('Natalia',   'Lopez',      '500000008', 'Patrullero',             'PN-T1-0008', 'natalia.lopez@policia.gov.co',    '3105000008', 'suboficial',        'T1'),
    ('Felipe',    'Castro',     '500000009', 'Patrullero',             'PN-T1-0009', 'felipe.castro@policia.gov.co',    '3105000009', 'suboficial',        'T1'),
    ('Laura',     'Mejia',      '500000010', 'Subintendente',          'PN-T1-0010', 'laura.mejia@policia.gov.co',      '3105000010', 'suboficial',        'T1'),
    ('Sebastian', 'Herrera',    '500000011', 'Patrullero',             'PN-T1-0011', 'sebastian.herrera@policia.gov.co','3105000011', 'suboficial',        'T1'),
    ('Paula',     'Rivera',     '500000012', 'Patrullero de policia',  'PN-T1-0012', 'paula.rivera@policia.gov.co',     '3105000012', 'centinela',         'T1'),
    ('Camilo',    'Cruz',       '500000013', 'Patrullero',             'PN-T1-0013', 'camilo.cruz@policia.gov.co',      '3105000013', 'suboficial',        'T1'),
    ('Daniela',   'Ortiz',      '500000014', 'Patrullero',             'PN-T1-0014', 'daniela.ortiz@policia.gov.co',    '3105000014', 'suboficial',        'T1'),
    ('Ricardo',   'Alvarez',    '500000015', 'Patrullero',             'PN-T1-0015', 'ricardo.alvarez@policia.gov.co',  '3105000015', 'suboficial',        'T1'),
    ('Sonia',     'Pena',       '500000016', 'Intendente',             'PN-T1-0016', 'sonia.pena@policia.gov.co',       '3105000016', 'suboficial',        'T1'),
    ('Jorge',     'Paredes',    '500000017', 'Patrullero',             'PN-T1-0017', 'jorge.paredes@policia.gov.co',    '3105000017', 'centinela',         'T1'),
    ('Mauricio',  'Silva',      '500000018', 'Patrullero',             'PN-T1-0018', 'mauricio.silva@policia.gov.co',   '3105000018', 'suboficial',        'T1'),
    ('Alejandra', 'Molina',     '500000019', 'Patrullero',             'PN-T1-0019', 'alejandra.molina@policia.gov.co', '3105000019', 'suboficial',        'T1'),
    ('Oscar',     'Mejia',      '500000020', 'Patrullero de policia',  'PN-T1-0020', 'oscar.mejia@policia.gov.co',      '3105000020', 'suboficial',        'T1'),

    # ===== TURNO 2 =====
    ('Ricardo',   'Gomez',      '501000001', 'Subcomisario',           'PN-T2-0001', 'ricardo.gomez@policia.gov.co',    '3105010001', 'comandante_guardia','T2'),
    ('Andres',    'Mejia',      '501000002', 'Patrullero',             'PN-T2-0002', 'andres.mejia@policia.gov.co',     '3105010002', 'custodio',          'T2'),
    ('Marco',     'Pena',       '501000003', 'Auxiliar de policia',    'PN-T2-0003', 'marco.pena@policia.gov.co',       '3105010003', 'centinela',         'T2'),
    ('Sofia',     'Vargas',     '501000004', 'Patrullero',             'PN-T2-0004', 'sofia.vargas@policia.gov.co',     '3105010004', 'suboficial',        'T2'),
    ('Juan',      'Castillo',   '501000005', 'Patrullero',             'PN-T2-0005', 'juan.castillo@policia.gov.co',    '3105010005', 'suboficial',        'T2'),
    ('Ricardo',   'Pena',       '501000006', 'Intendente',             'PN-T2-0006', 'ricardo.pena@policia.gov.co',     '3105010006', 'suboficial',        'T2'),
    ('Mariana',   'Cruz',       '501000007', 'Intendente jefe',        'PN-T2-0007', 'mariana.cruz@policia.gov.co',     '3105010007', 'suboficial',        'T2'),
    ('Pablo',     'Rueda',      '501000008', 'Patrullero',             'PN-T2-0008', 'pablo.rueda@policia.gov.co',      '3105010008', 'suboficial',        'T2'),
    ('Camila',    'Quiroz',     '501000009', 'Patrullero',             'PN-T2-0009', 'camila.quiroz@policia.gov.co',    '3105010009', 'suboficial',        'T2'),
    ('Sergio',    'Ochoa',      '501000010', 'Subcomisario',           'PN-T2-0010', 'sergio.ochoa@policia.gov.co',     '3105010010', 'suboficial',        'T2'),
    ('Valeria',   'Rios',       '501000011', 'Patrullero',             'PN-T2-0011', 'valeria.rios@policia.gov.co',     '3105010011', 'suboficial',        'T2'),
    ('Hugo',      'Lopez',      '501000012', 'Patrullero',             'PN-T2-0012', 'hugo.lopez@policia.gov.co',       '3105010012', 'centinela',         'T2'),
    ('Adriana',   'Herrera',    '501000013', 'Patrullero',             'PN-T2-0013', 'adriana.herrera@policia.gov.co',  '3105010013', 'suboficial',        'T2'),
    ('Gustavo',   'Molina',     '501000014', 'Patrullero',             'PN-T2-0014', 'gustavo.molina@policia.gov.co',   '3105010014', 'suboficial',        'T2'),
    ('Lorena',    'Paredes',    '501000015', 'Patrullero',             'PN-T2-0015', 'lorena.paredes@policia.gov.co',   '3105010015', 'suboficial',        'T2'),
    ('Eduardo',   'Vargas',     '501000016', 'Intendente',             'PN-T2-0016', 'eduardo.vargas@policia.gov.co',   '3105010016', 'suboficial',        'T2'),
    ('Monica',    'Pena',       '501000017', 'Patrullero',             'PN-T2-0017', 'monica.pena@policia.gov.co',      '3105010017', 'centinela',         'T2'),
    ('Carlos',    'Torres',     '501000018', 'Patrullero',             'PN-T2-0018', 'carlos.torres@policia.gov.co',    '3105010018', 'suboficial',        'T2'),
    ('Patricia',  'Salazar',    '501000019', 'Patrullero',             'PN-T2-0019', 'patricia.salazar@policia.gov.co', '3105010019', 'suboficial',        'T2'),
    ('German',    'Cruz',       '501000020', 'Patrullero de policia',  'PN-T2-0020', 'german.cruz@policia.gov.co',      '3105010020', 'suboficial',        'T2'),

    # ===== TURNO 3 =====
    ('Fernando',  'Rojas',      '502000001', 'Comisario',              'PN-T3-0001', 'fernando.rojas@policia.gov.co',   '3105020001', 'comandante_guardia','T3'),
    ('Marco',     'Avila',      '502000002', 'Teniente',               'PN-T3-0002', 'marco.avila@policia.gov.co',      '3105020002', 'custodio',          'T3'),
    ('Andres',    'Pena',       '502000003', 'Auxiliar de policia',    'PN-T3-0003', 'andres.pena@policia.gov.co',      '3105020003', 'centinela',         'T3'),
    ('Beatriz',   'Molina',     '502000004', 'Patrullero',             'PN-T3-0004', 'beatriz.molina@policia.gov.co',   '3105020004', 'suboficial',        'T3'),
    ('Hector',    'Salinas',    '502000005', 'Patrullero',             'PN-T3-0005', 'hector.salinas@policia.gov.co',   '3105020005', 'suboficial',        'T3'),
    ('Alejandro', 'Mejia',      '502000006', 'Intendente',             'PN-T3-0006', 'alejandro.mejia@policia.gov.co',  '3105020006', 'suboficial',        'T3'),
    ('Catalina',  'Rojas',      '502000007', 'Intendente jefe',        'PN-T3-0007', 'catalina.rojas@policia.gov.co',   '3105020007', 'suboficial',        'T3'),
    ('Mauricio',  'Pineda',     '502000008', 'Patrullero',             'PN-T3-0008', 'mauricio.pineda@policia.gov.co',  '3105020008', 'suboficial',        'T3'),
    ('Valentina', 'Castro',     '502000009', 'Patrullero',             'PN-T3-0009', 'valentina.castro@policia.gov.co', '3105020009', 'suboficial',        'T3'),
    ('Diego',     'Moreno',     '502000010', 'Intendente',             'PN-T3-0010', 'diego.moreno@policia.gov.co',     '3105020010', 'suboficial',        'T3'),
    ('Isabel',    'Torres',     '502000011', 'Patrullero',             'PN-T3-0011', 'isabel.torres@policia.gov.co',    '3105020011', 'suboficial',        'T3'),
    ('Raul',      'Mendoza',    '502000012', 'Patrullero',             'PN-T3-0012', 'raul.mendoza@policia.gov.co',     '3105020012', 'centinela',         'T3'),
    ('Gloria',    'Sanchez',    '502000013', 'Patrullero',             'PN-T3-0013', 'gloria.sanchez@policia.gov.co',   '3105020013', 'suboficial',        'T3'),
    ('Hernan',    'Bravo',      '502000014', 'Patrullero',             'PN-T3-0014', 'hernan.bravo@policia.gov.co',     '3105020014', 'suboficial',        'T3'),
    ('Ariadna',   'Pabon',      '502000015', 'Patrullero',             'PN-T3-0015', 'ariadna.pabon@policia.gov.co',    '3105020015', 'suboficial',        'T3'),
    ('Eduardo',   'Ramirez',    '502000016', 'Intendente',             'PN-T3-0016', 'eduardo.ramirez@policia.gov.co',  '3105020016', 'suboficial',        'T3'),
    ('Maria',     'Jimenez',    '502000017', 'Patrullero',             'PN-T3-0017', 'maria.jimenez@policia.gov.co',    '3105020017', 'centinela',         'T3'),
    ('Luis',      'Herrera',    '502000018', 'Patrullero',             'PN-T3-0018', 'luis.herrera@policia.gov.co',     '3105020018', 'suboficial',        'T3'),
    ('Carolina',  'Pena',       '502000019', 'Patrullero',             'PN-T3-0019', 'carolina.pena@policia.gov.co',    '3105020019', 'suboficial',        'T3'),
    ('Gonzalo',   'Ruiz',       '502000020', 'Patrullero de policia',  'PN-T3-0020', 'gonzalo.ruiz@policia.gov.co',     '3105020020', 'suboficial',        'T3'),

    # ===== SALA SIEPS (sin turno) =====
    ('Maria',     'Valenzuela', '503000001', 'Patrullero de policia',  'PN-S-0001',  'maria.valenzuela@policia.gov.co', '3105030001', 'sala_sieps',        None),
    ('Andres',    'Duarte',     '503000002', 'Patrullero',             'PN-S-0002',  'andres.duarte@policia.gov.co',    '3105030002', 'sala_sieps',        None),
    ('Sergio',    'Navarro',    '503000003', 'Subteniente',            'PN-S-0003',  'sergio.navarro@policia.gov.co',   '3105030003', 'sala_sieps',        None),
    ('Laura',     'Cardenas',   '503000004', 'Intendente',             'PN-S-0004',  'laura.cardenas@policia.gov.co',   '3105030004', 'sala_sieps',        None),
    ('Carlos',    'Pinto',      '503000005', 'Comisario',              'PN-S-0005',  'carlos.pinto@policia.gov.co',     '3105030005', 'sala_sieps',        None),
]

INSERT_SQL = """
    INSERT INTO usuarios
        (nombre, apellido, cedula, rango, placa, correo, telefono, password_hash, rol_id, turno_id, estado)
    VALUES (
        %(nombre)s, %(apellido)s, %(cedula)s, %(rango)s, %(placa)s,
        %(correo)s, %(telefono)s, %(password_hash)s,
        (SELECT id_rol  FROM roles  WHERE nombre       = %(rol)s),
        (SELECT id_turno FROM turnos WHERE nombre_turno = %(turno)s),
        'ACTIVO'
    )
"""

INSERT_SQL_SIN_TURNO = """
    INSERT INTO usuarios
        (nombre, apellido, cedula, rango, placa, correo, telefono, password_hash, rol_id, turno_id, estado)
    VALUES (
        %(nombre)s, %(apellido)s, %(cedula)s, %(rango)s, %(placa)s,
        %(correo)s, %(telefono)s, %(password_hash)s,
        (SELECT id_rol FROM roles WHERE nombre = %(rol)s),
        NULL,
        'ACTIVO'
    )
"""


def main():
    print("Generando hash bcrypt para contrasena '1234'...")
    password_hash = generar_hash(PASSWORD_PLAIN)
    print(f"Hash generado: {password_hash[:30]}...")

    connection = None
    cursor = None
    try:
        connection = mysql.connector.connect(**DB_CONFIG)
        cursor = connection.cursor()
        print(f"Conectado a MySQL ({DB_CONFIG['database']})\n")

        insertados = 0
        omitidos = 0
        for u in USUARIOS:
            nombre, apellido, cedula, rango, placa, correo, telefono, rol, turno = u
            params = {
                'nombre': nombre, 'apellido': apellido, 'cedula': cedula,
                'rango': rango, 'placa': placa, 'correo': correo,
                'telefono': telefono, 'password_hash': password_hash,
                'rol': rol, 'turno': turno,
            }
            try:
                if turno is None:
                    cursor.execute(INSERT_SQL_SIN_TURNO, params)
                else:
                    cursor.execute(INSERT_SQL, params)
                insertados += 1
                print(f"  OK  {placa} - {nombre} {apellido} ({rol})")
            except mysql.connector.IntegrityError as e:
                omitidos += 1
                print(f"  --  {placa} - {nombre} {apellido}: ya existe ({e.msg})")

        connection.commit()
        print(f"\nListo: {insertados} usuarios insertados, {omitidos} omitidos.")
        print(f"Contrasena de todos los usuarios: '{PASSWORD_PLAIN}'")

    except mysql.connector.Error as e:
        print(f"Error de conexion o ejecucion: {e}")
        if connection:
            connection.rollback()
        sys.exit(1)
    finally:
        if cursor:
            cursor.close()
        if connection:
            connection.close()
            print("Conexion cerrada.")


if __name__ == "__main__":
    main()
