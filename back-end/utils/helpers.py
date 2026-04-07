import os
import uuid
from urllib.parse import quote

from werkzeug.utils import secure_filename


VALID_CATEGORIES = [
    "vestidos",
    "blusas",
    "calcas",
    "saias",
    "shorts",
    "acessorios",
    "superiores",
    "inferiores",
    "ongs",
]
VALID_SIZES = ["PP", "P", "M", "G", "GG", "Unico"]
VALID_CONDITIONS = ["novo_com_etiqueta", "seminovo", "bom_estado"]
VALID_AVAILABILITY = ["disponivel", "reservado", "vendido"]


def allowed_file(filename, allowed_extensions):
    return "." in filename and filename.rsplit(".", 1)[1].lower() in allowed_extensions


def parse_bool(value, default=False):
    if value is None:
        return default
    if isinstance(value, bool):
        return value
    return str(value).strip().lower() in {"1", "true", "sim", "yes", "on"}


def save_uploaded_file(file_storage, upload_folder, allowed_extensions):
    if not file_storage or not file_storage.filename:
        return None
    if not allowed_file(file_storage.filename, allowed_extensions):
        raise ValueError("Arquivo de imagem invalido")

    os.makedirs(upload_folder, exist_ok=True)
    original_name = secure_filename(file_storage.filename)
    filename = f"{uuid.uuid4().hex}_{original_name}"
    destination = os.path.join(upload_folder, filename)
    file_storage.save(destination)
    return f"/static/uploads/{filename}"


def build_whatsapp_url(phone, product_name):
    message = quote(f"Oi! Tenho interesse na peca: {product_name}.")
    return f"https://wa.me/{phone}?text={message}"
