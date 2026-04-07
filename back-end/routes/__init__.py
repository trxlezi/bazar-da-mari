from auth import auth_bp
from routes.products import products_bp


def init_routes(app):
    @app.get("/health")
    def health_check():
        return {"status": "ok"}, 200

    app.register_blueprint(auth_bp)
    app.register_blueprint(products_bp)
