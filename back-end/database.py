import json
import os
import sqlite3
from contextlib import closing
from contextlib import contextmanager

from werkzeug.security import generate_password_hash

from utils.helpers import build_whatsapp_url


def connect_db(config):
    connection = sqlite3.connect(config["DATABASE_PATH"])
    connection.row_factory = sqlite3.Row
    return connection


@contextmanager
def db_session(config):
    with closing(connect_db(config)) as connection:
        yield connection


def initialize_database(config):
    os.makedirs(config["UPLOAD_FOLDER"], exist_ok=True)

    with db_session(config) as connection:
        cursor = connection.cursor()
        cursor.execute(
            """
            CREATE TABLE IF NOT EXISTS admins (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT NOT NULL UNIQUE,
                password_hash TEXT NOT NULL,
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            )
            """
        )
        cursor.execute(
            """
            CREATE TABLE IF NOT EXISTS products (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                category TEXT NOT NULL,
                price REAL NOT NULL,
                description TEXT NOT NULL DEFAULT '',
                size TEXT NOT NULL,
                condition TEXT NOT NULL,
                availability TEXT NOT NULL DEFAULT 'disponivel',
                featured INTEGER NOT NULL DEFAULT 0,
                archived INTEGER NOT NULL DEFAULT 0,
                image_primary TEXT,
                gallery_json TEXT NOT NULL DEFAULT '[]',
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
                updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            )
            """
        )
        cursor.execute(
            """
            CREATE TABLE IF NOT EXISTS legacy_migrations (
                source_table TEXT PRIMARY KEY
            )
            """
        )
        cursor.execute(
            """
            INSERT INTO admins (username, password_hash)
            VALUES (?, ?)
            ON CONFLICT(username) DO UPDATE SET password_hash = excluded.password_hash
            """,
            (
                config["ADMIN_USERNAME"],
                generate_password_hash(config["ADMIN_PASSWORD"]),
            ),
        )
        connection.commit()
        migrate_legacy_tables(connection, config)


def migrate_legacy_tables(connection, config):
    legacy_tables = ("superiores", "inferiores", "ongs")
    cursor = connection.cursor()

    for table_name in legacy_tables:
        migration = cursor.execute(
            "SELECT 1 FROM legacy_migrations WHERE source_table = ?",
            (table_name,),
        ).fetchone()
        if migration:
            continue

        exists = cursor.execute(
            """
            SELECT 1 FROM sqlite_master
            WHERE type = 'table' AND name = ?
            """,
            (table_name,),
        ).fetchone()
        if not exists:
            continue

        rows = cursor.execute(f"SELECT * FROM {table_name}").fetchall()
        for row in rows:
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
                VALUES (?, ?, ?, ?, ?, ?, ?, 0, 0, ?, '[]')
                """,
                (
                    row["name"],
                    table_name,
                    row["price"],
                    row["description"] or "",
                    "Unico",
                    "bom_estado",
                    "disponivel",
                    row["image"],
                ),
            )

        cursor.execute(
            "INSERT INTO legacy_migrations (source_table) VALUES (?)",
            (table_name,),
        )
        connection.commit()


def serialize_product(row, config):
    gallery = json.loads(row["gallery_json"] or "[]")
    return {
        "id": row["id"],
        "name": row["name"],
        "category": row["category"],
        "price": float(row["price"]),
        "description": row["description"],
        "size": row["size"],
        "condition": row["condition"],
        "availability": row["availability"],
        "featured": bool(row["featured"]),
        "archived": bool(row["archived"]),
        "image_primary": row["image_primary"],
        "gallery": gallery,
        "whatsapp_url": build_whatsapp_url(config["WHATSAPP_PHONE"], row["name"]),
    }
