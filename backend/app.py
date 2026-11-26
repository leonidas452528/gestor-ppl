import os
import logging
import atexit
from flask import Flask, send_from_directory, jsonify
from flask_session import Session
from config import Config
from db.connection import init_pool, close_pool
from extensions import limiter

# Importar Blueprints
from routes.user_routes import user_bp
from routes.usuarios_routes import usuarios_bp
from routes.auth_routes import auth_bp
from routes.ppls_routes import ppls_bp
from routes.estadisticas_routes import estadisticas_bp
from routes.admin_routes import admin_bp
from routes.seguimiento_routes import seguimiento_bp
from routes.minuta_routes import minuta_bp
from routes.traslados_routes import traslados_bp

# Configurar logging centralizado
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s [%(levelname)s] %(name)s: %(message)s',
    datefmt='%Y-%m-%d %H:%M:%S'
)
logger = logging.getLogger(__name__)


def create_app():
    """Crea y configura la aplicacion Flask."""
    app = Flask(__name__,
                static_folder=os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'dist'),
                static_url_path='')

    # 1. Cargar configuracion
    app.config.from_object(Config)

    # 2. Configurar Sesion del lado del servidor
    if not os.path.exists(app.config['SESSION_FILE_DIR']):
        os.makedirs(app.config['SESSION_FILE_DIR'])
    Session(app)

    # 3. Inicializar rate limiter
    limiter.init_app(app)

    # 4. Inicializar pool de conexiones a MySQL
    try:
        init_pool()
    except Exception as e:
        logger.error("No se pudo inicializar el pool de BD: %s", e)

    # Cerrar pool al apagar
    atexit.register(close_pool)

    # 5. Registrar Blueprints de la API
    app.register_blueprint(user_bp, url_prefix='/api')
    app.register_blueprint(usuarios_bp, url_prefix='/api')
    app.register_blueprint(auth_bp, url_prefix='/api')
    app.register_blueprint(ppls_bp, url_prefix='/api')
    app.register_blueprint(estadisticas_bp, url_prefix='/api')
    app.register_blueprint(admin_bp, url_prefix='/api')
    app.register_blueprint(seguimiento_bp, url_prefix='/api')
    app.register_blueprint(minuta_bp, url_prefix='/api')
    app.register_blueprint(traslados_bp, url_prefix='/api')

    # 6. Manejadores de error centralizados
    @app.errorhandler(404)
    def not_found(e):
        from flask import request
        if request.path.startswith('/api/'):
            return jsonify({"ok": False, "error": "Recurso no encontrado"}), 404
        return send_from_directory(app.static_folder, 'index.html')

    @app.errorhandler(429)
    def ratelimit_handler(e):
        return jsonify({
            "ok": False,
            "error": "Demasiadas solicitudes. Intente de nuevo en unos momentos."
        }), 429

    @app.errorhandler(500)
    def internal_error(e):
        logger.error("Error interno del servidor: %s", e)
        return jsonify({"ok": False, "error": "Error interno del servidor"}), 500

    # 7. Ruta raíz para la app React
    @app.route('/')
    def index():
        return send_from_directory(app.static_folder, 'index.html')

    logger.info("Aplicacion GestorPPL iniciada correctamente")
    return app

app = create_app()

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=Config.DEBUG)
