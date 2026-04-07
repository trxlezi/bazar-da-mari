import io
import os
import shutil
import tempfile
import unittest
from pathlib import Path
import sys


BACKEND_DIR = Path(__file__).resolve().parents[1]
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))


class CatalogApiTests(unittest.TestCase):
    def setUp(self):
        self.temp_dir = tempfile.mkdtemp()
        self.database_path = os.path.join(self.temp_dir, "test.db")
        self.upload_folder = os.path.join(self.temp_dir, "uploads")

        os.environ["DATABASE_PATH"] = self.database_path
        os.environ["UPLOAD_FOLDER"] = self.upload_folder
        os.environ["SECRET_KEY"] = "test-secret-with-at-least-32-bytes"
        os.environ["ADMIN_USERNAME"] = "mari"
        os.environ["ADMIN_PASSWORD"] = "senha-segura"
        os.environ["WHATSAPP_PHONE"] = "5511999999999"

        from app import create_app

        self.app = create_app(
            {
                "TESTING": True,
                "DATABASE_PATH": self.database_path,
                "UPLOAD_FOLDER": self.upload_folder,
                "SECRET_KEY": "test-secret-with-at-least-32-bytes",
                "ADMIN_USERNAME": "mari",
                "ADMIN_PASSWORD": "senha-segura",
                "WHATSAPP_PHONE": "5511999999999",
            }
        )
        self.client = self.app.test_client()

    def tearDown(self):
        shutil.rmtree(self.temp_dir)

    def login(self):
        response = self.client.post(
            "/auth/login",
            json={"username": "mari", "password": "senha-segura"},
        )
        self.assertEqual(response.status_code, 200)
        return response.get_json()["access_token"]

    def create_product(self, token, **overrides):
        payload = {
            "name": "Vestido Floral",
            "category": "vestidos",
            "price": "79.90",
            "description": "Vestido leve para o dia a dia.",
            "size": "M",
            "condition": "seminovo",
            "availability": "disponivel",
            "featured": "true",
            "image": (io.BytesIO(b"image-bytes"), "foto.jpg"),
        }
        payload.update(overrides)

        return self.client.post(
            "/admin/produtos",
            data=payload,
            headers={"Authorization": f"Bearer {token}"},
            content_type="multipart/form-data",
        )

    def test_login_rejects_invalid_credentials(self):
        response = self.client.post(
            "/auth/login",
            json={"username": "mari", "password": "senha-errada"},
        )

        self.assertEqual(response.status_code, 401)
        self.assertEqual(response.get_json()["error"], "Credenciais invalidas")

    def test_admin_can_create_and_update_product(self):
        token = self.login()

        create_response = self.create_product(token)
        self.assertEqual(create_response.status_code, 201)
        product_id = create_response.get_json()["product"]["id"]

        update_response = self.client.put(
            f"/admin/produtos/{product_id}",
            data={
                "name": "Vestido Floral Premium",
                "category": "vestidos",
                "price": "89.90",
                "description": "Modelo atualizado.",
                "size": "G",
                "condition": "novo_com_etiqueta",
                "availability": "reservado",
                "featured": "false",
            },
            headers={"Authorization": f"Bearer {token}"},
            content_type="multipart/form-data",
        )

        self.assertEqual(update_response.status_code, 200)
        updated = update_response.get_json()["product"]
        self.assertEqual(updated["name"], "Vestido Floral Premium")
        self.assertEqual(updated["size"], "G")
        self.assertEqual(updated["availability"], "reservado")
        self.assertFalse(updated["featured"])

    def test_public_catalog_filters_available_products(self):
        token = self.login()
        self.create_product(token, category="vestidos", size="M", condition="seminovo")
        self.create_product(
            token,
            name="Blazer Linho",
            category="blusas",
            size="P",
            condition="novo_com_etiqueta",
            availability="reservado",
            featured="false",
            image=(io.BytesIO(b"image-2"), "blazer.jpg"),
        )

        response = self.client.get(
            "/produtos?category=vestidos&size=M&condition=seminovo&availability=disponivel"
        )

        self.assertEqual(response.status_code, 200)
        data = response.get_json()
        self.assertEqual(data["total"], 1)
        self.assertEqual(data["items"][0]["name"], "Vestido Floral")
        self.assertIn("whatsapp_url", data["items"][0])

    def test_status_endpoint_updates_availability_and_archived_state(self):
        token = self.login()
        create_response = self.create_product(token)
        product_id = create_response.get_json()["product"]["id"]

        patch_response = self.client.patch(
            f"/admin/produtos/{product_id}/status",
            json={"availability": "vendido", "archived": True},
            headers={"Authorization": f"Bearer {token}"},
        )

        self.assertEqual(patch_response.status_code, 200)
        product = patch_response.get_json()["product"]
        self.assertEqual(product["availability"], "vendido")
        self.assertTrue(product["archived"])

    def test_public_detail_returns_404_for_archived_product(self):
        token = self.login()
        create_response = self.create_product(token)
        product_id = create_response.get_json()["product"]["id"]

        self.client.patch(
            f"/admin/produtos/{product_id}/status",
            json={"archived": True},
            headers={"Authorization": f"Bearer {token}"},
        )

        response = self.client.get(f"/produtos/{product_id}")

        self.assertEqual(response.status_code, 404)
        self.assertEqual(response.get_json()["error"], "Produto nao encontrado")

    def test_admin_list_includes_archived_products(self):
        token = self.login()
        create_response = self.create_product(token)
        product_id = create_response.get_json()["product"]["id"]

        self.client.patch(
            f"/admin/produtos/{product_id}/status",
            json={"archived": True},
            headers={"Authorization": f"Bearer {token}"},
        )

        response = self.client.get(
            "/admin/produtos?include_archived=true",
            headers={"Authorization": f"Bearer {token}"},
        )

        self.assertEqual(response.status_code, 200)
        data = response.get_json()
        self.assertEqual(data["total"], 1)
        self.assertTrue(data["items"][0]["archived"])

    def test_migrates_legacy_category_tables(self):
        import sqlite3

        connection = sqlite3.connect(self.database_path)
        cursor = connection.cursor()
        cursor.execute(
            """
            CREATE TABLE superiores (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                price REAL NOT NULL,
                description TEXT,
                image TEXT
            )
            """
        )
        cursor.execute(
            """
            INSERT INTO superiores (name, price, description, image)
            VALUES ('Camisa Vintage', 49.9, 'Migrado da base antiga.', '/static/uploads/camisa.jpg')
            """
        )
        connection.commit()
        connection.close()

        from database import initialize_database

        initialize_database(self.app.config)

        response = self.client.get("/produtos")

        self.assertEqual(response.status_code, 200)
        payload = response.get_json()
        self.assertEqual(payload["total"], 1)
        self.assertEqual(payload["items"][0]["name"], "Camisa Vintage")
        self.assertEqual(payload["items"][0]["category"], "superiores")


if __name__ == "__main__":
    unittest.main()
