from flask_limiter import Limiter
from flask_limiter.util import get_remote_address

# Rate limiter global - se inicializa con init_app en create_app()
limiter = Limiter(
    key_func=get_remote_address,
    default_limits=["200 per minute"],
    storage_uri="memory://"
)
