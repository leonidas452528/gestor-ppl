# GestorPPL: gestión de Personas Privadas de la Libertad y personal de custodia

Proyecto final de **Ingeniería de Software II** (Universidad Libre, Cali). Es un sistema web para que una estación de policía gestione a las personas privadas de la libertad (PPL), sus traslados y el seguimiento, y también los turnos, la minuta y el personal.

![Login](docs/capturas/inicio.png)

## Módulos
- **Autenticación y 6 roles** (oficial, suboficial, comandante de guardia, custodio, sala SIEPS y centinela) con sesiones del lado del servidor, contraseñas con **bcrypt** y límite de intentos (**Flask-Limiter**).
- **PPLs:** registro, búsqueda, estado e importación y exportación con Excel.
- **Traslados** y **seguimiento** de cada PPL.
- **Turnos y minuta** del personal.
- **Usuarios y roles** (administración).
- **Estadísticas** para el tablero.

## Tecnologías
| Capa | Stack |
|---|---|
| Frontend | React + Vite, Tailwind CSS, Radix UI, framer-motion, axios, xlsx |
| Backend | Python, Flask (blueprints por módulo + capa de servicios), Flask-Session, Flask-CORS, Flask-Limiter, bcrypt |
| Datos | MySQL / MariaDB (`backend/init_db/create_gestion_ppls.sql`), openpyxl |

Documentación del curso: [modelo arquitectónico](docs/modelo-arquitectonico.pdf) · [informe final](docs/proyecto-final.pdf).

## Cómo correrlo
```bash
# Base de datos (MySQL/XAMPP)
mysql -u root < backend/init_db/create_gestion_ppls.sql

# Backend
cd backend
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env               # credenciales de MySQL y SECRET_KEY
python init_db/insert_usuarios.py  # usuarios de prueba con contraseña hasheada
python app.py                      # http://localhost:5000

# Frontend
cd ..
npm install
npm run dev                        # http://localhost:5173
```
Guía detallada del backend: [backend/README.md](backend/README.md).

> Los datos de usuarios incluidos son **ficticios** (cédulas 8000000xx, correos de ejemplo).
