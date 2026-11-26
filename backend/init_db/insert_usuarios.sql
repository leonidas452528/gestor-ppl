-- ===================================================================
-- DATOS DE PRUEBA: Usuarios del sistema GestorPPL
-- Compatible con MySQL/MariaDB (XAMPP)
--
-- IMPORTANTE: Este archivo NO genera hashes bcrypt.
-- Las contrasenas quedan como placeholder 'CAMBIAR'.
-- Usa el script Python para insertar usuarios con hash real:
--   python init_db/insert_usuarios.py
-- ===================================================================

USE gestion_ppls;

-- ===== OFICIALES =====
INSERT IGNORE INTO usuarios (nombre, apellido, cedula, rango, placa, correo, telefono, password_hash, rol_id, turno_id, estado)
VALUES ('Jorge', 'Puentes', '800000001', 'Teniente Coronel', 'PN-TC-0001', 'jorge.puentes@policia.gov.co', '3108000001', 'CAMBIAR',
    (SELECT id_rol FROM roles WHERE nombre = 'oficial'),
    (SELECT id_turno FROM turnos WHERE nombre_turno = 'T1'), 'ACTIVO');

INSERT IGNORE INTO usuarios (nombre, apellido, cedula, rango, placa, correo, telefono, password_hash, rol_id, turno_id, estado)
VALUES ('Carlos', 'Arias', '800000002', 'Teniente', 'PN-TE-0002', 'carlos.arias@policia.gov.co', '3118000002', 'CAMBIAR',
    (SELECT id_rol FROM roles WHERE nombre = 'oficial'),
    (SELECT id_turno FROM turnos WHERE nombre_turno = 'T2'), 'ACTIVO');

INSERT IGNORE INTO usuarios (nombre, apellido, cedula, rango, placa, correo, telefono, password_hash, rol_id, turno_id, estado)
VALUES ('William', 'Ortiz', '800000003', 'Subteniente', 'PN-ST-0003', 'william.ortiz@policia.gov.co', '3128000003', 'CAMBIAR',
    (SELECT id_rol FROM roles WHERE nombre = 'oficial'),
    (SELECT id_turno FROM turnos WHERE nombre_turno = 'T3'), 'ACTIVO');

-- ===== TURNO 1 =====
INSERT IGNORE INTO usuarios (nombre, apellido, cedula, rango, placa, correo, telefono, password_hash, rol_id, turno_id, estado)
VALUES ('Javier', 'Morales', '500000001', 'Subintendente', 'PN-T1-0001', 'javier.morales@policia.gov.co', '3105000001', 'CAMBIAR', (SELECT id_rol FROM roles WHERE nombre='comandante_guardia'), (SELECT id_turno FROM turnos WHERE nombre_turno='T1'), 'ACTIVO');

INSERT IGNORE INTO usuarios (nombre, apellido, cedula, rango, placa, correo, telefono, password_hash, rol_id, turno_id, estado)
VALUES ('Mateo', 'Ramirez', '500000002', 'Patrullero', 'PN-T1-0002', 'mateo.ramirez@policia.gov.co', '3105000002', 'CAMBIAR', (SELECT id_rol FROM roles WHERE nombre='custodio'), (SELECT id_turno FROM turnos WHERE nombre_turno='T1'), 'ACTIVO');

INSERT IGNORE INTO usuarios (nombre, apellido, cedula, rango, placa, correo, telefono, password_hash, rol_id, turno_id, estado)
VALUES ('Luis', 'Gomez', '500000003', 'Auxiliar de policia', 'PN-T1-0003', 'luis.gomez@policia.gov.co', '3105000003', 'CAMBIAR', (SELECT id_rol FROM roles WHERE nombre='centinela'), (SELECT id_turno FROM turnos WHERE nombre_turno='T1'), 'ACTIVO');

INSERT IGNORE INTO usuarios (nombre, apellido, cedula, rango, placa, correo, telefono, password_hash, rol_id, turno_id, estado)
VALUES ('Maria', 'Fernandez', '500000004', 'Patrullero', 'PN-T1-0004', 'maria.fernandez@policia.gov.co', '3105000004', 'CAMBIAR', (SELECT id_rol FROM roles WHERE nombre='suboficial'), (SELECT id_turno FROM turnos WHERE nombre_turno='T1'), 'ACTIVO');

INSERT IGNORE INTO usuarios (nombre, apellido, cedula, rango, placa, correo, telefono, password_hash, rol_id, turno_id, estado)
VALUES ('Carlos', 'Rodriguez', '500000005', 'Patrullero', 'PN-T1-0005', 'carlos.rodriguez@policia.gov.co', '3105000005', 'CAMBIAR', (SELECT id_rol FROM roles WHERE nombre='suboficial'), (SELECT id_turno FROM turnos WHERE nombre_turno='T1'), 'ACTIVO');

INSERT IGNORE INTO usuarios (nombre, apellido, cedula, rango, placa, correo, telefono, password_hash, rol_id, turno_id, estado)
VALUES ('Andres', 'Torres', '500000006', 'Intendente', 'PN-T1-0006', 'andres.torres@policia.gov.co', '3105000006', 'CAMBIAR', (SELECT id_rol FROM roles WHERE nombre='suboficial'), (SELECT id_turno FROM turnos WHERE nombre_turno='T1'), 'ACTIVO');

INSERT IGNORE INTO usuarios (nombre, apellido, cedula, rango, placa, correo, telefono, password_hash, rol_id, turno_id, estado)
VALUES ('Diego', 'Sanchez', '500000007', 'Intendente jefe', 'PN-T1-0007', 'diego.sanchez@policia.gov.co', '3105000007', 'CAMBIAR', (SELECT id_rol FROM roles WHERE nombre='suboficial'), (SELECT id_turno FROM turnos WHERE nombre_turno='T1'), 'ACTIVO');

INSERT IGNORE INTO usuarios (nombre, apellido, cedula, rango, placa, correo, telefono, password_hash, rol_id, turno_id, estado)
VALUES ('Natalia', 'Lopez', '500000008', 'Patrullero', 'PN-T1-0008', 'natalia.lopez@policia.gov.co', '3105000008', 'CAMBIAR', (SELECT id_rol FROM roles WHERE nombre='suboficial'), (SELECT id_turno FROM turnos WHERE nombre_turno='T1'), 'ACTIVO');

INSERT IGNORE INTO usuarios (nombre, apellido, cedula, rango, placa, correo, telefono, password_hash, rol_id, turno_id, estado)
VALUES ('Felipe', 'Castro', '500000009', 'Patrullero', 'PN-T1-0009', 'felipe.castro@policia.gov.co', '3105000009', 'CAMBIAR', (SELECT id_rol FROM roles WHERE nombre='suboficial'), (SELECT id_turno FROM turnos WHERE nombre_turno='T1'), 'ACTIVO');

INSERT IGNORE INTO usuarios (nombre, apellido, cedula, rango, placa, correo, telefono, password_hash, rol_id, turno_id, estado)
VALUES ('Laura', 'Mejia', '500000010', 'Subintendente', 'PN-T1-0010', 'laura.mejia@policia.gov.co', '3105000010', 'CAMBIAR', (SELECT id_rol FROM roles WHERE nombre='suboficial'), (SELECT id_turno FROM turnos WHERE nombre_turno='T1'), 'ACTIVO');

INSERT IGNORE INTO usuarios (nombre, apellido, cedula, rango, placa, correo, telefono, password_hash, rol_id, turno_id, estado)
VALUES ('Sebastian', 'Herrera', '500000011', 'Patrullero', 'PN-T1-0011', 'sebastian.herrera@policia.gov.co', '3105000011', 'CAMBIAR', (SELECT id_rol FROM roles WHERE nombre='suboficial'), (SELECT id_turno FROM turnos WHERE nombre_turno='T1'), 'ACTIVO');

INSERT IGNORE INTO usuarios (nombre, apellido, cedula, rango, placa, correo, telefono, password_hash, rol_id, turno_id, estado)
VALUES ('Paula', 'Rivera', '500000012', 'Patrullero de policia', 'PN-T1-0012', 'paula.rivera@policia.gov.co', '3105000012', 'CAMBIAR', (SELECT id_rol FROM roles WHERE nombre='centinela'), (SELECT id_turno FROM turnos WHERE nombre_turno='T1'), 'ACTIVO');

INSERT IGNORE INTO usuarios (nombre, apellido, cedula, rango, placa, correo, telefono, password_hash, rol_id, turno_id, estado)
VALUES ('Camilo', 'Cruz', '500000013', 'Patrullero', 'PN-T1-0013', 'camilo.cruz@policia.gov.co', '3105000013', 'CAMBIAR', (SELECT id_rol FROM roles WHERE nombre='suboficial'), (SELECT id_turno FROM turnos WHERE nombre_turno='T1'), 'ACTIVO');

INSERT IGNORE INTO usuarios (nombre, apellido, cedula, rango, placa, correo, telefono, password_hash, rol_id, turno_id, estado)
VALUES ('Daniela', 'Ortiz', '500000014', 'Patrullero', 'PN-T1-0014', 'daniela.ortiz@policia.gov.co', '3105000014', 'CAMBIAR', (SELECT id_rol FROM roles WHERE nombre='suboficial'), (SELECT id_turno FROM turnos WHERE nombre_turno='T1'), 'ACTIVO');

INSERT IGNORE INTO usuarios (nombre, apellido, cedula, rango, placa, correo, telefono, password_hash, rol_id, turno_id, estado)
VALUES ('Ricardo', 'Alvarez', '500000015', 'Patrullero', 'PN-T1-0015', 'ricardo.alvarez@policia.gov.co', '3105000015', 'CAMBIAR', (SELECT id_rol FROM roles WHERE nombre='suboficial'), (SELECT id_turno FROM turnos WHERE nombre_turno='T1'), 'ACTIVO');

INSERT IGNORE INTO usuarios (nombre, apellido, cedula, rango, placa, correo, telefono, password_hash, rol_id, turno_id, estado)
VALUES ('Sonia', 'Pena', '500000016', 'Intendente', 'PN-T1-0016', 'sonia.pena@policia.gov.co', '3105000016', 'CAMBIAR', (SELECT id_rol FROM roles WHERE nombre='suboficial'), (SELECT id_turno FROM turnos WHERE nombre_turno='T1'), 'ACTIVO');

INSERT IGNORE INTO usuarios (nombre, apellido, cedula, rango, placa, correo, telefono, password_hash, rol_id, turno_id, estado)
VALUES ('Jorge', 'Paredes', '500000017', 'Patrullero', 'PN-T1-0017', 'jorge.paredes@policia.gov.co', '3105000017', 'CAMBIAR', (SELECT id_rol FROM roles WHERE nombre='centinela'), (SELECT id_turno FROM turnos WHERE nombre_turno='T1'), 'ACTIVO');

INSERT IGNORE INTO usuarios (nombre, apellido, cedula, rango, placa, correo, telefono, password_hash, rol_id, turno_id, estado)
VALUES ('Mauricio', 'Silva', '500000018', 'Patrullero', 'PN-T1-0018', 'mauricio.silva@policia.gov.co', '3105000018', 'CAMBIAR', (SELECT id_rol FROM roles WHERE nombre='suboficial'), (SELECT id_turno FROM turnos WHERE nombre_turno='T1'), 'ACTIVO');

INSERT IGNORE INTO usuarios (nombre, apellido, cedula, rango, placa, correo, telefono, password_hash, rol_id, turno_id, estado)
VALUES ('Alejandra', 'Molina', '500000019', 'Patrullero', 'PN-T1-0019', 'alejandra.molina@policia.gov.co', '3105000019', 'CAMBIAR', (SELECT id_rol FROM roles WHERE nombre='suboficial'), (SELECT id_turno FROM turnos WHERE nombre_turno='T1'), 'ACTIVO');

INSERT IGNORE INTO usuarios (nombre, apellido, cedula, rango, placa, correo, telefono, password_hash, rol_id, turno_id, estado)
VALUES ('Oscar', 'Mejia', '500000020', 'Patrullero de policia', 'PN-T1-0020', 'oscar.mejia@policia.gov.co', '3105000020', 'CAMBIAR', (SELECT id_rol FROM roles WHERE nombre='suboficial'), (SELECT id_turno FROM turnos WHERE nombre_turno='T1'), 'ACTIVO');

-- ===== TURNO 2 =====
INSERT IGNORE INTO usuarios (nombre, apellido, cedula, rango, placa, correo, telefono, password_hash, rol_id, turno_id, estado)
VALUES ('Ricardo', 'Gomez', '501000001', 'Subcomisario', 'PN-T2-0001', 'ricardo.gomez@policia.gov.co', '3105010001', 'CAMBIAR', (SELECT id_rol FROM roles WHERE nombre='comandante_guardia'), (SELECT id_turno FROM turnos WHERE nombre_turno='T2'), 'ACTIVO');

INSERT IGNORE INTO usuarios (nombre, apellido, cedula, rango, placa, correo, telefono, password_hash, rol_id, turno_id, estado)
VALUES ('Andres', 'Mejia', '501000002', 'Patrullero', 'PN-T2-0002', 'andres.mejia@policia.gov.co', '3105010002', 'CAMBIAR', (SELECT id_rol FROM roles WHERE nombre='custodio'), (SELECT id_turno FROM turnos WHERE nombre_turno='T2'), 'ACTIVO');

INSERT IGNORE INTO usuarios (nombre, apellido, cedula, rango, placa, correo, telefono, password_hash, rol_id, turno_id, estado)
VALUES ('Marco', 'Pena', '501000003', 'Auxiliar de policia', 'PN-T2-0003', 'marco.pena@policia.gov.co', '3105010003', 'CAMBIAR', (SELECT id_rol FROM roles WHERE nombre='centinela'), (SELECT id_turno FROM turnos WHERE nombre_turno='T2'), 'ACTIVO');

INSERT IGNORE INTO usuarios (nombre, apellido, cedula, rango, placa, correo, telefono, password_hash, rol_id, turno_id, estado)
VALUES ('Sofia', 'Vargas', '501000004', 'Patrullero', 'PN-T2-0004', 'sofia.vargas@policia.gov.co', '3105010004', 'CAMBIAR', (SELECT id_rol FROM roles WHERE nombre='suboficial'), (SELECT id_turno FROM turnos WHERE nombre_turno='T2'), 'ACTIVO');

INSERT IGNORE INTO usuarios (nombre, apellido, cedula, rango, placa, correo, telefono, password_hash, rol_id, turno_id, estado)
VALUES ('Juan', 'Castillo', '501000005', 'Patrullero', 'PN-T2-0005', 'juan.castillo@policia.gov.co', '3105010005', 'CAMBIAR', (SELECT id_rol FROM roles WHERE nombre='suboficial'), (SELECT id_turno FROM turnos WHERE nombre_turno='T2'), 'ACTIVO');

INSERT IGNORE INTO usuarios (nombre, apellido, cedula, rango, placa, correo, telefono, password_hash, rol_id, turno_id, estado)
VALUES ('Ricardo', 'Pena', '501000006', 'Intendente', 'PN-T2-0006', 'ricardo.pena@policia.gov.co', '3105010006', 'CAMBIAR', (SELECT id_rol FROM roles WHERE nombre='suboficial'), (SELECT id_turno FROM turnos WHERE nombre_turno='T2'), 'ACTIVO');

INSERT IGNORE INTO usuarios (nombre, apellido, cedula, rango, placa, correo, telefono, password_hash, rol_id, turno_id, estado)
VALUES ('Mariana', 'Cruz', '501000007', 'Intendente jefe', 'PN-T2-0007', 'mariana.cruz@policia.gov.co', '3105010007', 'CAMBIAR', (SELECT id_rol FROM roles WHERE nombre='suboficial'), (SELECT id_turno FROM turnos WHERE nombre_turno='T2'), 'ACTIVO');

INSERT IGNORE INTO usuarios (nombre, apellido, cedula, rango, placa, correo, telefono, password_hash, rol_id, turno_id, estado)
VALUES ('Pablo', 'Rueda', '501000008', 'Patrullero', 'PN-T2-0008', 'pablo.rueda@policia.gov.co', '3105010008', 'CAMBIAR', (SELECT id_rol FROM roles WHERE nombre='suboficial'), (SELECT id_turno FROM turnos WHERE nombre_turno='T2'), 'ACTIVO');

INSERT IGNORE INTO usuarios (nombre, apellido, cedula, rango, placa, correo, telefono, password_hash, rol_id, turno_id, estado)
VALUES ('Camila', 'Quiroz', '501000009', 'Patrullero', 'PN-T2-0009', 'camila.quiroz@policia.gov.co', '3105010009', 'CAMBIAR', (SELECT id_rol FROM roles WHERE nombre='suboficial'), (SELECT id_turno FROM turnos WHERE nombre_turno='T2'), 'ACTIVO');

INSERT IGNORE INTO usuarios (nombre, apellido, cedula, rango, placa, correo, telefono, password_hash, rol_id, turno_id, estado)
VALUES ('Sergio', 'Ochoa', '501000010', 'Subcomisario', 'PN-T2-0010', 'sergio.ochoa@policia.gov.co', '3105010010', 'CAMBIAR', (SELECT id_rol FROM roles WHERE nombre='suboficial'), (SELECT id_turno FROM turnos WHERE nombre_turno='T2'), 'ACTIVO');

INSERT IGNORE INTO usuarios (nombre, apellido, cedula, rango, placa, correo, telefono, password_hash, rol_id, turno_id, estado)
VALUES ('Valeria', 'Rios', '501000011', 'Patrullero', 'PN-T2-0011', 'valeria.rios@policia.gov.co', '3105010011', 'CAMBIAR', (SELECT id_rol FROM roles WHERE nombre='suboficial'), (SELECT id_turno FROM turnos WHERE nombre_turno='T2'), 'ACTIVO');

INSERT IGNORE INTO usuarios (nombre, apellido, cedula, rango, placa, correo, telefono, password_hash, rol_id, turno_id, estado)
VALUES ('Hugo', 'Lopez', '501000012', 'Patrullero', 'PN-T2-0012', 'hugo.lopez@policia.gov.co', '3105010012', 'CAMBIAR', (SELECT id_rol FROM roles WHERE nombre='centinela'), (SELECT id_turno FROM turnos WHERE nombre_turno='T2'), 'ACTIVO');

INSERT IGNORE INTO usuarios (nombre, apellido, cedula, rango, placa, correo, telefono, password_hash, rol_id, turno_id, estado)
VALUES ('Adriana', 'Herrera', '501000013', 'Patrullero', 'PN-T2-0013', 'adriana.herrera@policia.gov.co', '3105010013', 'CAMBIAR', (SELECT id_rol FROM roles WHERE nombre='suboficial'), (SELECT id_turno FROM turnos WHERE nombre_turno='T2'), 'ACTIVO');

INSERT IGNORE INTO usuarios (nombre, apellido, cedula, rango, placa, correo, telefono, password_hash, rol_id, turno_id, estado)
VALUES ('Gustavo', 'Molina', '501000014', 'Patrullero', 'PN-T2-0014', 'gustavo.molina@policia.gov.co', '3105010014', 'CAMBIAR', (SELECT id_rol FROM roles WHERE nombre='suboficial'), (SELECT id_turno FROM turnos WHERE nombre_turno='T2'), 'ACTIVO');

INSERT IGNORE INTO usuarios (nombre, apellido, cedula, rango, placa, correo, telefono, password_hash, rol_id, turno_id, estado)
VALUES ('Lorena', 'Paredes', '501000015', 'Patrullero', 'PN-T2-0015', 'lorena.paredes@policia.gov.co', '3105010015', 'CAMBIAR', (SELECT id_rol FROM roles WHERE nombre='suboficial'), (SELECT id_turno FROM turnos WHERE nombre_turno='T2'), 'ACTIVO');

INSERT IGNORE INTO usuarios (nombre, apellido, cedula, rango, placa, correo, telefono, password_hash, rol_id, turno_id, estado)
VALUES ('Eduardo', 'Vargas', '501000016', 'Intendente', 'PN-T2-0016', 'eduardo.vargas@policia.gov.co', '3105010016', 'CAMBIAR', (SELECT id_rol FROM roles WHERE nombre='suboficial'), (SELECT id_turno FROM turnos WHERE nombre_turno='T2'), 'ACTIVO');

INSERT IGNORE INTO usuarios (nombre, apellido, cedula, rango, placa, correo, telefono, password_hash, rol_id, turno_id, estado)
VALUES ('Monica', 'Pena', '501000017', 'Patrullero', 'PN-T2-0017', 'monica.pena@policia.gov.co', '3105010017', 'CAMBIAR', (SELECT id_rol FROM roles WHERE nombre='centinela'), (SELECT id_turno FROM turnos WHERE nombre_turno='T2'), 'ACTIVO');

INSERT IGNORE INTO usuarios (nombre, apellido, cedula, rango, placa, correo, telefono, password_hash, rol_id, turno_id, estado)
VALUES ('Carlos', 'Torres', '501000018', 'Patrullero', 'PN-T2-0018', 'carlos.torres@policia.gov.co', '3105010018', 'CAMBIAR', (SELECT id_rol FROM roles WHERE nombre='suboficial'), (SELECT id_turno FROM turnos WHERE nombre_turno='T2'), 'ACTIVO');

INSERT IGNORE INTO usuarios (nombre, apellido, cedula, rango, placa, correo, telefono, password_hash, rol_id, turno_id, estado)
VALUES ('Patricia', 'Salazar', '501000019', 'Patrullero', 'PN-T2-0019', 'patricia.salazar@policia.gov.co', '3105010019', 'CAMBIAR', (SELECT id_rol FROM roles WHERE nombre='suboficial'), (SELECT id_turno FROM turnos WHERE nombre_turno='T2'), 'ACTIVO');

INSERT IGNORE INTO usuarios (nombre, apellido, cedula, rango, placa, correo, telefono, password_hash, rol_id, turno_id, estado)
VALUES ('German', 'Cruz', '501000020', 'Patrullero de policia', 'PN-T2-0020', 'german.cruz@policia.gov.co', '3105010020', 'CAMBIAR', (SELECT id_rol FROM roles WHERE nombre='suboficial'), (SELECT id_turno FROM turnos WHERE nombre_turno='T2'), 'ACTIVO');

-- ===== TURNO 3 =====
INSERT IGNORE INTO usuarios (nombre, apellido, cedula, rango, placa, correo, telefono, password_hash, rol_id, turno_id, estado)
VALUES ('Fernando', 'Rojas', '502000001', 'Comisario', 'PN-T3-0001', 'fernando.rojas@policia.gov.co', '3105020001', 'CAMBIAR', (SELECT id_rol FROM roles WHERE nombre='comandante_guardia'), (SELECT id_turno FROM turnos WHERE nombre_turno='T3'), 'ACTIVO');

INSERT IGNORE INTO usuarios (nombre, apellido, cedula, rango, placa, correo, telefono, password_hash, rol_id, turno_id, estado)
VALUES ('Marco', 'Avila', '502000002', 'Teniente', 'PN-T3-0002', 'marco.avila@policia.gov.co', '3105020002', 'CAMBIAR', (SELECT id_rol FROM roles WHERE nombre='custodio'), (SELECT id_turno FROM turnos WHERE nombre_turno='T3'), 'ACTIVO');

INSERT IGNORE INTO usuarios (nombre, apellido, cedula, rango, placa, correo, telefono, password_hash, rol_id, turno_id, estado)
VALUES ('Andres', 'Pena', '502000003', 'Auxiliar de policia', 'PN-T3-0003', 'andres.pena@policia.gov.co', '3105020003', 'CAMBIAR', (SELECT id_rol FROM roles WHERE nombre='centinela'), (SELECT id_turno FROM turnos WHERE nombre_turno='T3'), 'ACTIVO');

INSERT IGNORE INTO usuarios (nombre, apellido, cedula, rango, placa, correo, telefono, password_hash, rol_id, turno_id, estado)
VALUES ('Beatriz', 'Molina', '502000004', 'Patrullero', 'PN-T3-0004', 'beatriz.molina@policia.gov.co', '3105020004', 'CAMBIAR', (SELECT id_rol FROM roles WHERE nombre='suboficial'), (SELECT id_turno FROM turnos WHERE nombre_turno='T3'), 'ACTIVO');

INSERT IGNORE INTO usuarios (nombre, apellido, cedula, rango, placa, correo, telefono, password_hash, rol_id, turno_id, estado)
VALUES ('Hector', 'Salinas', '502000005', 'Patrullero', 'PN-T3-0005', 'hector.salinas@policia.gov.co', '3105020005', 'CAMBIAR', (SELECT id_rol FROM roles WHERE nombre='suboficial'), (SELECT id_turno FROM turnos WHERE nombre_turno='T3'), 'ACTIVO');

INSERT IGNORE INTO usuarios (nombre, apellido, cedula, rango, placa, correo, telefono, password_hash, rol_id, turno_id, estado)
VALUES ('Alejandro', 'Mejia', '502000006', 'Intendente', 'PN-T3-0006', 'alejandro.mejia@policia.gov.co', '3105020006', 'CAMBIAR', (SELECT id_rol FROM roles WHERE nombre='suboficial'), (SELECT id_turno FROM turnos WHERE nombre_turno='T3'), 'ACTIVO');

INSERT IGNORE INTO usuarios (nombre, apellido, cedula, rango, placa, correo, telefono, password_hash, rol_id, turno_id, estado)
VALUES ('Catalina', 'Rojas', '502000007', 'Intendente jefe', 'PN-T3-0007', 'catalina.rojas@policia.gov.co', '3105020007', 'CAMBIAR', (SELECT id_rol FROM roles WHERE nombre='suboficial'), (SELECT id_turno FROM turnos WHERE nombre_turno='T3'), 'ACTIVO');

INSERT IGNORE INTO usuarios (nombre, apellido, cedula, rango, placa, correo, telefono, password_hash, rol_id, turno_id, estado)
VALUES ('Mauricio', 'Pineda', '502000008', 'Patrullero', 'PN-T3-0008', 'mauricio.pineda@policia.gov.co', '3105020008', 'CAMBIAR', (SELECT id_rol FROM roles WHERE nombre='suboficial'), (SELECT id_turno FROM turnos WHERE nombre_turno='T3'), 'ACTIVO');

INSERT IGNORE INTO usuarios (nombre, apellido, cedula, rango, placa, correo, telefono, password_hash, rol_id, turno_id, estado)
VALUES ('Valentina', 'Castro', '502000009', 'Patrullero', 'PN-T3-0009', 'valentina.castro@policia.gov.co', '3105020009', 'CAMBIAR', (SELECT id_rol FROM roles WHERE nombre='suboficial'), (SELECT id_turno FROM turnos WHERE nombre_turno='T3'), 'ACTIVO');

INSERT IGNORE INTO usuarios (nombre, apellido, cedula, rango, placa, correo, telefono, password_hash, rol_id, turno_id, estado)
VALUES ('Diego', 'Moreno', '502000010', 'Intendente', 'PN-T3-0010', 'diego.moreno@policia.gov.co', '3105020010', 'CAMBIAR', (SELECT id_rol FROM roles WHERE nombre='suboficial'), (SELECT id_turno FROM turnos WHERE nombre_turno='T3'), 'ACTIVO');

INSERT IGNORE INTO usuarios (nombre, apellido, cedula, rango, placa, correo, telefono, password_hash, rol_id, turno_id, estado)
VALUES ('Isabel', 'Torres', '502000011', 'Patrullero', 'PN-T3-0011', 'isabel.torres@policia.gov.co', '3105020011', 'CAMBIAR', (SELECT id_rol FROM roles WHERE nombre='suboficial'), (SELECT id_turno FROM turnos WHERE nombre_turno='T3'), 'ACTIVO');

INSERT IGNORE INTO usuarios (nombre, apellido, cedula, rango, placa, correo, telefono, password_hash, rol_id, turno_id, estado)
VALUES ('Raul', 'Mendoza', '502000012', 'Patrullero', 'PN-T3-0012', 'raul.mendoza@policia.gov.co', '3105020012', 'CAMBIAR', (SELECT id_rol FROM roles WHERE nombre='centinela'), (SELECT id_turno FROM turnos WHERE nombre_turno='T3'), 'ACTIVO');

INSERT IGNORE INTO usuarios (nombre, apellido, cedula, rango, placa, correo, telefono, password_hash, rol_id, turno_id, estado)
VALUES ('Gloria', 'Sanchez', '502000013', 'Patrullero', 'PN-T3-0013', 'gloria.sanchez@policia.gov.co', '3105020013', 'CAMBIAR', (SELECT id_rol FROM roles WHERE nombre='suboficial'), (SELECT id_turno FROM turnos WHERE nombre_turno='T3'), 'ACTIVO');

INSERT IGNORE INTO usuarios (nombre, apellido, cedula, rango, placa, correo, telefono, password_hash, rol_id, turno_id, estado)
VALUES ('Hernan', 'Bravo', '502000014', 'Patrullero', 'PN-T3-0014', 'hernan.bravo@policia.gov.co', '3105020014', 'CAMBIAR', (SELECT id_rol FROM roles WHERE nombre='suboficial'), (SELECT id_turno FROM turnos WHERE nombre_turno='T3'), 'ACTIVO');

INSERT IGNORE INTO usuarios (nombre, apellido, cedula, rango, placa, correo, telefono, password_hash, rol_id, turno_id, estado)
VALUES ('Ariadna', 'Pabon', '502000015', 'Patrullero', 'PN-T3-0015', 'ariadna.pabon@policia.gov.co', '3105020015', 'CAMBIAR', (SELECT id_rol FROM roles WHERE nombre='suboficial'), (SELECT id_turno FROM turnos WHERE nombre_turno='T3'), 'ACTIVO');

INSERT IGNORE INTO usuarios (nombre, apellido, cedula, rango, placa, correo, telefono, password_hash, rol_id, turno_id, estado)
VALUES ('Eduardo', 'Ramirez', '502000016', 'Intendente', 'PN-T3-0016', 'eduardo.ramirez@policia.gov.co', '3105020016', 'CAMBIAR', (SELECT id_rol FROM roles WHERE nombre='suboficial'), (SELECT id_turno FROM turnos WHERE nombre_turno='T3'), 'ACTIVO');

INSERT IGNORE INTO usuarios (nombre, apellido, cedula, rango, placa, correo, telefono, password_hash, rol_id, turno_id, estado)
VALUES ('Maria', 'Jimenez', '502000017', 'Patrullero', 'PN-T3-0017', 'maria.jimenez@policia.gov.co', '3105020017', 'CAMBIAR', (SELECT id_rol FROM roles WHERE nombre='centinela'), (SELECT id_turno FROM turnos WHERE nombre_turno='T3'), 'ACTIVO');

INSERT IGNORE INTO usuarios (nombre, apellido, cedula, rango, placa, correo, telefono, password_hash, rol_id, turno_id, estado)
VALUES ('Luis', 'Herrera', '502000018', 'Patrullero', 'PN-T3-0018', 'luis.herrera@policia.gov.co', '3105020018', 'CAMBIAR', (SELECT id_rol FROM roles WHERE nombre='suboficial'), (SELECT id_turno FROM turnos WHERE nombre_turno='T3'), 'ACTIVO');

INSERT IGNORE INTO usuarios (nombre, apellido, cedula, rango, placa, correo, telefono, password_hash, rol_id, turno_id, estado)
VALUES ('Carolina', 'Pena', '502000019', 'Patrullero', 'PN-T3-0019', 'carolina.pena@policia.gov.co', '3105020019', 'CAMBIAR', (SELECT id_rol FROM roles WHERE nombre='suboficial'), (SELECT id_turno FROM turnos WHERE nombre_turno='T3'), 'ACTIVO');

INSERT IGNORE INTO usuarios (nombre, apellido, cedula, rango, placa, correo, telefono, password_hash, rol_id, turno_id, estado)
VALUES ('Gonzalo', 'Ruiz', '502000020', 'Patrullero de policia', 'PN-T3-0020', 'gonzalo.ruiz@policia.gov.co', '3105020020', 'CAMBIAR', (SELECT id_rol FROM roles WHERE nombre='suboficial'), (SELECT id_turno FROM turnos WHERE nombre_turno='T3'), 'ACTIVO');

-- ===== SALA SIEPS (sin turno) =====
INSERT IGNORE INTO usuarios (nombre, apellido, cedula, rango, placa, correo, telefono, password_hash, rol_id, turno_id, estado)
VALUES ('Maria', 'Valenzuela', '503000001', 'Patrullero de policia', 'PN-S-0001', 'maria.valenzuela@policia.gov.co', '3105030001', 'CAMBIAR', (SELECT id_rol FROM roles WHERE nombre='sala_sieps'), NULL, 'ACTIVO');

INSERT IGNORE INTO usuarios (nombre, apellido, cedula, rango, placa, correo, telefono, password_hash, rol_id, turno_id, estado)
VALUES ('Andres', 'Duarte', '503000002', 'Patrullero', 'PN-S-0002', 'andres.duarte@policia.gov.co', '3105030002', 'CAMBIAR', (SELECT id_rol FROM roles WHERE nombre='sala_sieps'), NULL, 'ACTIVO');

INSERT IGNORE INTO usuarios (nombre, apellido, cedula, rango, placa, correo, telefono, password_hash, rol_id, turno_id, estado)
VALUES ('Sergio', 'Navarro', '503000003', 'Subteniente', 'PN-S-0003', 'sergio.navarro@policia.gov.co', '3105030003', 'CAMBIAR', (SELECT id_rol FROM roles WHERE nombre='sala_sieps'), NULL, 'ACTIVO');

INSERT IGNORE INTO usuarios (nombre, apellido, cedula, rango, placa, correo, telefono, password_hash, rol_id, turno_id, estado)
VALUES ('Laura', 'Cardenas', '503000004', 'Intendente', 'PN-S-0004', 'laura.cardenas@policia.gov.co', '3105030004', 'CAMBIAR', (SELECT id_rol FROM roles WHERE nombre='sala_sieps'), NULL, 'ACTIVO');

INSERT IGNORE INTO usuarios (nombre, apellido, cedula, rango, placa, correo, telefono, password_hash, rol_id, turno_id, estado)
VALUES ('Carlos', 'Pinto', '503000005', 'Comisario', 'PN-S-0005', 'carlos.pinto@policia.gov.co', '3105030005', 'CAMBIAR', (SELECT id_rol FROM roles WHERE nombre='sala_sieps'), NULL, 'ACTIVO');
