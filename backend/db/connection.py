import mysql.connector
from mysql.connector import pooling
import logging
import config

logger = logging.getLogger(__name__)

_pool = None


def init_pool():
    """
    Inicializa el pool de conexiones MySQL.
    Debe llamarse una sola vez al iniciar la aplicacion.
    """
    global _pool
    if _pool is not None:
        return

    try:
        _pool = pooling.MySQLConnectionPool(
            pool_name="gestorppl",
            pool_size=10,
            host=config.Config.DB_HOST,
            port=config.Config.DB_PORT,
            database=config.Config.DB_NAME,
            user=config.Config.DB_USER,
            password=config.Config.DB_PASSWORD,
            charset='utf8mb4',
            collation='utf8mb4_unicode_ci',
            autocommit=False
        )
        logger.info("Pool de conexiones MySQL inicializado (pool_size=10)")
    except mysql.connector.Error as e:
        logger.error("Error al crear pool de conexiones: %s", e)
        raise


def get_connection():
    """
    Obtiene una conexion del pool.
    Si el pool no esta inicializado, crea una conexion directa como fallback.
    """
    global _pool
    if _pool is not None:
        try:
            return _pool.get_connection()
        except mysql.connector.Error as e:
            logger.error("Error al obtener conexion del pool: %s", e)
            raise

    # Fallback: conexion directa si el pool no esta inicializado
    try:
        return mysql.connector.connect(
            host=config.Config.DB_HOST,
            port=config.Config.DB_PORT,
            database=config.Config.DB_NAME,
            user=config.Config.DB_USER,
            password=config.Config.DB_PASSWORD,
            charset='utf8mb4',
            collation='utf8mb4_unicode_ci',
            autocommit=False
        )
    except mysql.connector.Error as e:
        logger.error("Error al conectar a MySQL: %s", e)
        raise


def close_pool():
    """Cierra el pool de conexiones al apagar la aplicacion."""
    global _pool
    if _pool is not None:
        _pool = None
        logger.info("Pool de conexiones MySQL cerrado")
