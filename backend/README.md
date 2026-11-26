# Backend del Sistema de Gestion de PPLs (GestorPPL)

Este es el backend del proyecto GestorPPL, desarrollado en Flask. Provee una API RESTful para interactuar con la base de datos MySQL y gestionar la logica de negocio de la aplicacion.

## Caracteristicas

- **Framework**: Flask
- **Base de Datos**: MySQL (conectado via `mysql-connector-python`)
- **Arquitectura Modular**: Blueprints para separar funcionalidades (Auth, Usuarios, PPLs, etc.).
- **Seguridad**: Autenticacion basada en sesiones y autorizacion por roles.
- **CORS Habilitado**: Permite peticiones desde el frontend en `http://localhost:5173`.
- **Entorno**: Gestion de variables de entorno con `python-dotenv`.
- **Testing**: Pruebas unitarias y de integracion con `pytest`.

---

## Guia de Instalacion y Ejecucion

Sigue estos pasos para poner en marcha el servidor de backend.

### 1. Crear y Activar un Entorno Virtual

Es una buena practica aislar las dependencias del proyecto. Desde la raiz del directorio `backend/`:

```bash
# Crear el entorno virtual
python -m venv venv

# Activar en Windows
.\venv\Scripts\activate

# Activar en macOS/Linux
source venv/bin/activate
```

### 2. Instalar Dependencias

Con el entorno virtual activado, instala todas las librerias necesarias desde el archivo `requirements.txt`.

```bash
pip install -r requirements.txt
```

### 3. Configurar Variables de Entorno

El proyecto utiliza un archivo `.env` para gestionar las credenciales de la base de datos y otras claves secretas. Copia el archivo de ejemplo y ajustalo con tus valores.

```bash
# En el directorio backend/
cp .env.example .env
```

Ahora, abre el archivo `.env` y modifica las siguientes variables si es necesario:

- `DB_HOST`: Host de la base de datos MySQL (ej. `localhost`).
- `DB_PORT`: Puerto de la base de datos MySQL (ej. `3306`).
- `DB_NAME`: Nombre de la base de datos.
- `DB_USER`: Usuario de la base de datos MySQL.
- `DB_PASSWORD`: Contrasena del usuario.
- `FLASK_SECRET_KEY`: Clave secreta para firmar las sesiones. Se recomienda generar una nueva para produccion.

### 4. Ejecutar la Aplicacion

Una vez configurado, puedes iniciar el servidor de Flask:

```bash
python app.py
```

El servidor se ejecutara en modo de depuracion en `http://0.0.0.0:5000`. Sera accesible desde tu maquina en `http://localhost:5000`.

---

## Ejecutar las Pruebas

Para verificar que los endpoints principales funcionan correctamente, puedes ejecutar el set de pruebas con `pytest`.

**Importante**: Las pruebas de integracion intentaran conectarse a la base de datos real definida en tu `.env` y realizar inicios de sesion. Asegurate de que los usuarios de prueba definidos en `tests/test_auth.py` y `tests/test_usuarios.py` existan en tu base de datos.

```bash
# Ejecutar las pruebas en modo silencioso
pytest -q

# Ejecutar con mas detalle
pytest -v
```

---

## Notas Adicionales

### Integracion con el Frontend

Este backend esta configurado para trabajar con un frontend (ej. React, Vue) que se ejecute en `http://localhost:5173`. La configuracion de CORS (`supports_credentials=True`) es crucial para permitir que el navegador envie y reciba la cookie de sesion.

El frontend debe asegurarse de incluir la opcion `credentials: 'include'` en todas sus llamadas `fetch` o `axios` para que la autenticacion por sesion funcione.

**Ejemplo de `fetch` en JavaScript:**
```javascript
fetch("http://localhost:5000/usuarios", {
  method: "GET",
  credentials: "include" // ¡Muy importante!
})
.then(response => response.json())
.then(data => console.log(data));
```