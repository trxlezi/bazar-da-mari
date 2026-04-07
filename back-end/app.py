from flask import Flask
from flask_cors import CORS

from config import Config
from database import initialize_database
from routes import init_routes


def create_app(config_overrides=None):
    app = Flask(__name__, static_folder="static", static_url_path="/static")
    app.config.from_object(Config)

    if config_overrides:
        app.config.update(config_overrides)

    cors_origins = app.config.get("CORS_ORIGINS") or "*"
    CORS(app, origins=cors_origins)
    initialize_database(app.config)
    init_routes(app)
    return app


app = create_app()


if __name__ == "__main__":
    app.run(port=5000)
