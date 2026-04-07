import datetime
from functools import wraps

import jwt
from flask import Blueprint, current_app, jsonify, request
from werkzeug.security import check_password_hash

from database import db_session


auth_bp = Blueprint("auth", __name__)


def create_access_token(username):
    return jwt.encode(
        {
            "user": username,
            "exp": datetime.datetime.now(datetime.UTC) + datetime.timedelta(hours=24),
        },
        current_app.config["SECRET_KEY"],
        algorithm="HS256",
    )


def token_required(view):
    @wraps(view)
    def wrapped(*args, **kwargs):
        header = request.headers.get("Authorization", "")
        if not header.startswith("Bearer "):
            return jsonify({"error": "Token ausente"}), 401

        token = header.split(" ", 1)[1]
        try:
            jwt.decode(
                token,
                current_app.config["SECRET_KEY"],
                algorithms=["HS256"],
            )
        except jwt.InvalidTokenError:
            return jsonify({"error": "Token invalido"}), 401

        return view(*args, **kwargs)

    return wrapped


@auth_bp.route("/auth/login", methods=["POST"])
def login():
    payload = request.get_json(silent=True) or {}
    username = (payload.get("username") or "").strip()
    password = payload.get("password") or ""

    with db_session(current_app.config) as connection:
        admin = connection.execute(
            "SELECT username, password_hash FROM admins WHERE username = ?",
            (username,),
        ).fetchone()

    if not admin or not check_password_hash(admin["password_hash"], password):
        return jsonify({"error": "Credenciais invalidas"}), 401

    return jsonify({"access_token": create_access_token(username)}), 200
