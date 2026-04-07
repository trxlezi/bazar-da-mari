import json

from flask import Blueprint, current_app, jsonify, request

from auth import token_required
from database import db_session, serialize_product
from utils.helpers import (
    VALID_AVAILABILITY,
    VALID_CATEGORIES,
    VALID_CONDITIONS,
    VALID_SIZES,
    parse_bool,
    save_uploaded_file,
)


products_bp = Blueprint("products", __name__)


def validation_error(message):
    return jsonify({"error": message}), 400


def parse_product_payload(existing=None):
    data = request.form if request.form else (request.get_json(silent=True) or {})
    product = {
        "name": (data.get("name") or (existing or {}).get("name", "")).strip(),
        "category": (data.get("category") or (existing or {}).get("category", "")).strip(),
        "price": data.get("price", (existing or {}).get("price")),
        "description": (data.get("description") or (existing or {}).get("description", "")).strip(),
        "size": (data.get("size") or (existing or {}).get("size", "Unico")).strip(),
        "condition": (data.get("condition") or (existing or {}).get("condition", "bom_estado")).strip(),
        "availability": (data.get("availability") or (existing or {}).get("availability", "disponivel")).strip(),
        "featured": parse_bool(data.get("featured"), (existing or {}).get("featured", False)),
        "archived": parse_bool(data.get("archived"), (existing or {}).get("archived", False)),
    }

    if not product["name"]:
        raise ValueError("Nome do produto e obrigatorio")
    if product["category"] not in VALID_CATEGORIES:
        raise ValueError("Categoria invalida")
    if product["size"] not in VALID_SIZES:
        raise ValueError("Tamanho invalido")
    if product["condition"] not in VALID_CONDITIONS:
        raise ValueError("Estado da peca invalido")
    if product["availability"] not in VALID_AVAILABILITY:
        raise ValueError("Disponibilidade invalida")

    try:
        product["price"] = float(product["price"])
    except (TypeError, ValueError):
        raise ValueError("Preco invalido") from None

    return product


def build_filters(include_archived=False):
    clauses = []
    values = []

    category = request.args.get("category")
    size = request.args.get("size")
    condition = request.args.get("condition")
    availability = request.args.get("availability")
    featured = request.args.get("featured")
    search = request.args.get("search")

    if not include_archived:
        clauses.append("archived = 0")

    if category:
        clauses.append("category = ?")
        values.append(category)
    if size:
        clauses.append("size = ?")
        values.append(size)
    if condition:
        clauses.append("condition = ?")
        values.append(condition)
    if availability:
        clauses.append("availability = ?")
        values.append(availability)
    if featured is not None:
        clauses.append("featured = ?")
        values.append(1 if parse_bool(featured) else 0)
    if search:
        clauses.append("(name LIKE ? OR description LIKE ?)")
        term = f"%{search}%"
        values.extend([term, term])

    where = f"WHERE {' AND '.join(clauses)}" if clauses else ""
    return where, values


def fetch_product(product_id, include_archived=False):
    query = "SELECT * FROM products WHERE id = ?"
    parameters = [product_id]
    if not include_archived:
        query += " AND archived = 0"

    with db_session(current_app.config) as connection:
        return connection.execute(query, parameters).fetchone()


@products_bp.route("/produtos", methods=["GET"])
def list_products():
    where, values = build_filters()
    query = f"SELECT * FROM products {where} ORDER BY featured DESC, created_at DESC, id DESC"

    with db_session(current_app.config) as connection:
        rows = connection.execute(query, values).fetchall()

    items = [serialize_product(row, current_app.config) for row in rows]
    return jsonify({"items": items, "total": len(items)}), 200


@products_bp.route("/produtos/<int:product_id>", methods=["GET"])
def get_product(product_id):
    row = fetch_product(product_id)
    if not row:
        return jsonify({"error": "Produto nao encontrado"}), 404

    return jsonify({"product": serialize_product(row, current_app.config)}), 200


@products_bp.route("/admin/produtos", methods=["GET"])
@token_required
def admin_list_products():
    include_archived = parse_bool(request.args.get("include_archived"))
    where, values = build_filters(include_archived=include_archived)
    query = f"SELECT * FROM products {where} ORDER BY archived ASC, created_at DESC, id DESC"

    with db_session(current_app.config) as connection:
        rows = connection.execute(query, values).fetchall()

    items = [serialize_product(row, current_app.config) for row in rows]
    return jsonify({"items": items, "total": len(items)}), 200


@products_bp.route("/admin/produtos", methods=["POST"])
@token_required
def create_product():
    try:
        product = parse_product_payload()
        image_primary = save_uploaded_file(
            request.files.get("image"),
            current_app.config["UPLOAD_FOLDER"],
            current_app.config["ALLOWED_EXTENSIONS"],
        )
        gallery_files = request.files.getlist("gallery")
        gallery = [
            save_uploaded_file(
                image,
                current_app.config["UPLOAD_FOLDER"],
                current_app.config["ALLOWED_EXTENSIONS"],
            )
            for image in gallery_files
            if image and image.filename
        ]
    except ValueError as exc:
        return validation_error(str(exc))

    with db_session(current_app.config) as connection:
        cursor = connection.cursor()
        cursor.execute(
            """
            INSERT INTO products (
                name,
                category,
                price,
                description,
                size,
                condition,
                availability,
                featured,
                archived,
                image_primary,
                gallery_json
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                product["name"],
                product["category"],
                product["price"],
                product["description"],
                product["size"],
                product["condition"],
                product["availability"],
                1 if product["featured"] else 0,
                1 if product["archived"] else 0,
                image_primary,
                json.dumps(gallery),
            ),
        )
        product_id = cursor.lastrowid
        connection.commit()
        row = connection.execute(
            "SELECT * FROM products WHERE id = ?",
            (product_id,),
        ).fetchone()

    return jsonify({"product": serialize_product(row, current_app.config)}), 201


@products_bp.route("/admin/produtos/<int:product_id>", methods=["PUT"])
@token_required
def update_product(product_id):
    existing_row = fetch_product(product_id, include_archived=True)
    if not existing_row:
        return jsonify({"error": "Produto nao encontrado"}), 404

    existing = serialize_product(existing_row, current_app.config)
    try:
        product = parse_product_payload(existing=existing)
        image_primary = save_uploaded_file(
            request.files.get("image"),
            current_app.config["UPLOAD_FOLDER"],
            current_app.config["ALLOWED_EXTENSIONS"],
        )
        gallery_files = request.files.getlist("gallery")
        gallery = existing["gallery"]
        if gallery_files:
            gallery = [
                save_uploaded_file(
                    image,
                    current_app.config["UPLOAD_FOLDER"],
                    current_app.config["ALLOWED_EXTENSIONS"],
                )
                for image in gallery_files
                if image and image.filename
            ]
    except ValueError as exc:
        return validation_error(str(exc))

    with db_session(current_app.config) as connection:
        connection.execute(
            """
            UPDATE products
            SET
                name = ?,
                category = ?,
                price = ?,
                description = ?,
                size = ?,
                condition = ?,
                availability = ?,
                featured = ?,
                archived = ?,
                image_primary = COALESCE(?, image_primary),
                gallery_json = ?,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
            """,
            (
                product["name"],
                product["category"],
                product["price"],
                product["description"],
                product["size"],
                product["condition"],
                product["availability"],
                1 if product["featured"] else 0,
                1 if product["archived"] else 0,
                image_primary,
                json.dumps(gallery),
                product_id,
            ),
        )
        connection.commit()
        row = connection.execute(
            "SELECT * FROM products WHERE id = ?",
            (product_id,),
        ).fetchone()

    return jsonify({"product": serialize_product(row, current_app.config)}), 200


@products_bp.route("/admin/produtos/<int:product_id>/status", methods=["PATCH"])
@token_required
def update_product_status(product_id):
    existing_row = fetch_product(product_id, include_archived=True)
    if not existing_row:
        return jsonify({"error": "Produto nao encontrado"}), 404

    payload = request.get_json(silent=True) or {}
    availability = payload.get("availability", existing_row["availability"])
    archived = parse_bool(payload.get("archived"), bool(existing_row["archived"]))

    if availability not in VALID_AVAILABILITY:
        return validation_error("Disponibilidade invalida")

    with db_session(current_app.config) as connection:
        connection.execute(
            """
            UPDATE products
            SET availability = ?, archived = ?, updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
            """,
            (availability, 1 if archived else 0, product_id),
        )
        connection.commit()
        row = connection.execute(
            "SELECT * FROM products WHERE id = ?",
            (product_id,),
        ).fetchone()

    return jsonify({"product": serialize_product(row, current_app.config)}), 200
