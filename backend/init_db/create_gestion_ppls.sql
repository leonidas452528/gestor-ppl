-- ===================================================================
-- SCHEMA MySQL/MariaDB para GestorPPL
-- Compatible con XAMPP (MySQL 8+ / MariaDB 10.2+)
-- Ejecutar en phpMyAdmin o via script Python
-- ===================================================================

CREATE DATABASE IF NOT EXISTS gestion_ppls
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE gestion_ppls;

-- ===================================================================
-- TABLAS PRINCIPALES
-- ===================================================================

CREATE TABLE IF NOT EXISTS roles (
    id_rol INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(50) UNIQUE NOT NULL,
    descripcion VARCHAR(200)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS turnos (
    id_turno INT AUTO_INCREMENT PRIMARY KEY,
    nombre_turno VARCHAR(10) NOT NULL,
    descripcion VARCHAR(100),
    hora_inicio VARCHAR(10),
    hora_fin VARCHAR(10),
    fecha_turno DATE DEFAULT (CURDATE()),
    oficial_encargado INT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS usuarios (
    id_usuario INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL,
    apellido VARCHAR(50) NOT NULL,
    cedula VARCHAR(20) NOT NULL,
    rango VARCHAR(30),
    placa VARCHAR(30),
    correo VARCHAR(100),
    telefono VARCHAR(20),
    password_hash VARCHAR(255),
    rol_id INT,
    turno_id INT,
    estado VARCHAR(30) DEFAULT 'ACTIVO',
    foto LONGTEXT,
    fecha_registro DATE DEFAULT (CURDATE()),
    ultima_conexion DATE,
    CONSTRAINT uq_usuarios_cedula UNIQUE (cedula),
    CONSTRAINT uq_usuarios_placa UNIQUE (placa),
    CONSTRAINT uq_usuarios_correo UNIQUE (correo),
    CONSTRAINT chk_usuario_estado CHECK (estado IN ('ACTIVO', 'DE PERMISO', 'CUMPLEAÑOS', 'INCAPACITADO', 'TRASLADADO', 'VACACIONES')),
    CONSTRAINT fk_usuario_rol FOREIGN KEY (rol_id) REFERENCES roles(id_rol),
    CONSTRAINT fk_usuario_turno FOREIGN KEY (turno_id) REFERENCES turnos(id_turno)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS ppls (
    id_ppl INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    cedula VARCHAR(20) NOT NULL,
    delito VARCHAR(100),
    fecha_captura DATE DEFAULT (CURDATE()),
    hora_captura VARCHAR(10) DEFAULT '00:00',
    ubicacion_actual VARCHAR(100),
    estado_salud VARCHAR(20) DEFAULT 'Normal',
    comportamiento VARCHAR(20) DEFAULT 'Normal',
    estado VARCHAR(50) DEFAULT 'RETENIDO',
    custodio_id INT,
    observaciones LONGTEXT,
    CONSTRAINT uq_ppls_cedula UNIQUE (cedula),
    CONSTRAINT chk_ppls_estado_salud CHECK (estado_salud IN ('Normal', 'Regular', 'Malo')),
    CONSTRAINT chk_ppls_comportamiento CHECK (comportamiento IN ('Normal', 'Regular', 'Malo')),
    CONSTRAINT fk_custodio FOREIGN KEY (custodio_id) REFERENCES usuarios(id_usuario)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS traslados (
    id_traslado INT AUTO_INCREMENT PRIMARY KEY,
    ppl_id INT NOT NULL,
    tipo_destino VARCHAR(20),
    destino VARCHAR(100),
    motivo VARCHAR(255),
    fecha_traslado DATE,
    CONSTRAINT fk_traslado_ppl FOREIGN KEY (ppl_id) REFERENCES ppls(id_ppl)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS estadisticas (
    id_estadistica INT AUTO_INCREMENT PRIMARY KEY,
    fecha DATE DEFAULT (CURDATE()),
    capturas_totales INT,
    vehiculos_recuperados INT,
    sustancias_incautadas INT,
    estacion VARCHAR(100),
    registrado_por INT,
    reporte_excel VARCHAR(255),
    CONSTRAINT fk_estadistica_usuario FOREIGN KEY (registrado_por) REFERENCES usuarios(id_usuario)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS minuta_poblacion (
    id_minuta INT AUTO_INCREMENT PRIMARY KEY,
    id_uniformado INT NOT NULL,
    fecha_hora DATETIME DEFAULT CURRENT_TIMESTAMP,
    descripcion LONGTEXT,
    turno_id INT,
    id_firmado_por INT,
    estado VARCHAR(20) DEFAULT 'ABIERTA',
    CONSTRAINT fk_minuta_uniformado FOREIGN KEY (id_uniformado) REFERENCES usuarios(id_usuario),
    CONSTRAINT fk_minuta_turno FOREIGN KEY (turno_id) REFERENCES turnos(id_turno),
    CONSTRAINT fk_minuta_firmado FOREIGN KEY (id_firmado_por) REFERENCES usuarios(id_usuario)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS bitacora_actividad (
    id_bitacora INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT,
    accion VARCHAR(255),
    fecha_hora DATETIME DEFAULT CURRENT_TIMESTAMP,
    ip_origen VARCHAR(45),
    CONSTRAINT fk_bitacora_usuario FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS seguimiento (
    id_seguimiento INT AUTO_INCREMENT PRIMARY KEY,
    ppl_id INT NOT NULL,
    fecha_evento DATE DEFAULT (CURDATE()),
    hora_evento VARCHAR(10) DEFAULT '00:00',
    tipo_evento VARCHAR(20) NOT NULL,
    titulo VARCHAR(100),
    descripcion LONGTEXT,
    CONSTRAINT fk_seguimiento_ppl FOREIGN KEY (ppl_id) REFERENCES ppls(id_ppl)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS historial_estado_usuario (
    id_historial INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT NOT NULL,
    id_usuario_modificador INT NOT NULL,
    estado_anterior VARCHAR(30),
    estado_nuevo VARCHAR(30) NOT NULL,
    fecha_modificacion DATETIME DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_historial_usuario FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario),
    CONSTRAINT fk_historial_modificador FOREIGN KEY (id_usuario_modificador) REFERENCES usuarios(id_usuario)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===================================================================
-- INDICES DE RENDIMIENTO
-- ===================================================================

CREATE INDEX idx_ppls_nombre ON ppls((LOWER(nombre)));
CREATE INDEX idx_ppls_estado ON ppls(estado);
CREATE INDEX idx_ppls_estado_salud ON ppls(estado_salud);
CREATE INDEX idx_ppls_comportamiento ON ppls(comportamiento);
CREATE INDEX idx_ppls_fecha_captura ON ppls(fecha_captura DESC);
CREATE INDEX idx_ppls_custodio ON ppls(custodio_id);

CREATE INDEX idx_usuarios_correo ON usuarios(correo);
CREATE INDEX idx_usuarios_estado ON usuarios(estado);
CREATE INDEX idx_usuarios_rol ON usuarios(rol_id);

CREATE INDEX idx_seguimiento_ppl ON seguimiento(ppl_id);
CREATE INDEX idx_seguimiento_fecha ON seguimiento(fecha_evento DESC);
CREATE INDEX idx_seguimiento_tipo ON seguimiento(tipo_evento);

CREATE INDEX idx_traslados_ppl ON traslados(ppl_id);
CREATE INDEX idx_traslados_fecha ON traslados(fecha_traslado DESC);

CREATE INDEX idx_minuta_fecha ON minuta_poblacion(fecha_hora DESC);
CREATE INDEX idx_minuta_uniformado ON minuta_poblacion(id_uniformado);

CREATE INDEX idx_bitacora_usuario ON bitacora_actividad(id_usuario);
CREATE INDEX idx_bitacora_fecha ON bitacora_actividad(fecha_hora DESC);

-- ===================================================================
-- DATOS INICIALES
-- ===================================================================

INSERT INTO roles (nombre, descripcion) VALUES
    ('oficial',            'Rango funcional: oficiales (ST, TE, CT, MY, TC, CR, BG, MG, GE)'),
    ('suboficial',         'Rango funcional: suboficiales (PP, PT, SI, IT, IJ, SC, CM)'),
    ('comandante_guardia', 'Responsable del turno y de la minuta'),
    ('custodio',           'Encargado de la custodia y estado de PPLs'),
    ('sala_sieps',         'Encargado de estadisticas y reportes'),
    ('centinela',          'Seguridad externa / control perimetral');

INSERT INTO turnos (nombre_turno, descripcion, hora_inicio, hora_fin) VALUES
    ('T1', 'Primer turno  - 9 PM a 6 AM', '21:00', '06:00'),
    ('T2', 'Segundo turno - 6 AM a 1 PM', '06:00', '13:00'),
    ('T3', 'Tercer turno  - 1 PM a 9 PM', '13:00', '21:00');

-- ===================================================================
-- VISTAS
-- ===================================================================

CREATE OR REPLACE VIEW vw_ppls_detalle AS
SELECT
    p.id_ppl, p.nombre, p.cedula, p.delito, p.estado, p.fecha_captura,
    p.hora_captura, p.ubicacion_actual, p.estado_salud, p.comportamiento,
    p.custodio_id, p.observaciones,
    u.nombre AS custodio_nombre, u.rango AS custodio_rango
FROM ppls p
LEFT JOIN usuarios u ON p.custodio_id = u.id_usuario;

CREATE OR REPLACE VIEW vw_minuta_turno AS
SELECT m.id_minuta, u.nombre AS uniformado, u.rango, m.fecha_hora,
       m.descripcion, t.nombre_turno, m.estado
FROM minuta_poblacion m
JOIN usuarios u ON m.id_uniformado = u.id_usuario
LEFT JOIN turnos t ON m.turno_id = t.id_turno;

CREATE OR REPLACE VIEW vw_usuarios_detalle AS
SELECT
    u.id_usuario, u.nombre, u.apellido, u.cedula, u.rango, u.placa,
    u.correo, u.telefono, u.estado,
    r.nombre AS rol,
    t.nombre_turno
FROM usuarios u
LEFT JOIN roles r ON u.rol_id = r.id_rol
LEFT JOIN turnos t ON u.turno_id = t.id_turno;

-- ===================================================================
-- PROCEDIMIENTO ALMACENADO
-- ===================================================================

DROP PROCEDURE IF EXISTS cambiar_estado_usuario;

CREATE PROCEDURE cambiar_estado_usuario(
    IN p_id_usuario INT,
    IN p_nuevo_estado VARCHAR(30),
    IN p_id_usuario_modificador INT
)
BEGIN
    DECLARE v_estado_anterior VARCHAR(30);
    SELECT estado INTO v_estado_anterior FROM usuarios WHERE id_usuario = p_id_usuario;
    UPDATE usuarios SET estado = p_nuevo_estado WHERE id_usuario = p_id_usuario;
    INSERT INTO historial_estado_usuario (id_usuario, id_usuario_modificador, estado_anterior, estado_nuevo)
    VALUES (p_id_usuario, p_id_usuario_modificador, v_estado_anterior, p_nuevo_estado);
END;
