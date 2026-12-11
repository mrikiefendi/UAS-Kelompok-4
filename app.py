import base64
import binascii
import hmac
from io import BytesIO
import os
from pathlib import Path
import re
import secrets
import sqlite3
from uuid import uuid4

import qrcode
from dotenv import load_dotenv
from flask import (
    Flask,
    abort,
    jsonify,
    make_response,
    render_template,
    request,
    session,
    url_for,
)
from qrcode.image.svg import SvgPathImage

load_dotenv()

app = Flask(__name__)
app.secret_key = os.environ.get("LACAKU_SECRET_KEY") or secrets.token_hex(32)
app.config.update(SESSION_COOKIE_HTTPONLY=True, SESSION_COOKIE_SAMESITE="Lax")
app.config["MAX_CONTENT_LENGTH"] = 8 * 1024 * 1024
DATABASE = Path(app.instance_path) / "lacaku.sqlite3"
Path(app.instance_path).mkdir(parents=True, exist_ok=True)


def init_database():
    with sqlite3.connect(DATABASE) as connection:
        connection.execute(
            """CREATE TABLE IF NOT EXISTS qr_items (
                id TEXT PRIMARY KEY,
                title TEXT NOT NULL,
                image_data TEXT NOT NULL
            )"""
        )


init_database()


@app.get("/")
def home():
    return render_template("index.html")


@app.post("/api/admin/login")
def admin_login():
    admin_email = os.environ.get("LACAKU_ADMIN_EMAIL", "").strip()
    admin_password = os.environ.get("LACAKU_ADMIN_PASSWORD", "")
    if not admin_email or not admin_password:
        return jsonify(error="Login petugas belum dikonfigurasi di server."), 503

    data = request.get_json(silent=True) or {}
    email = str(data.get("email", "")).strip()
    password = str(data.get("password", ""))
    valid_email = hmac.compare_digest(email.casefold(), admin_email.casefold())
    valid_password = hmac.compare_digest(password, admin_password)
    if not (valid_email and valid_password):
        return jsonify(error="Email atau kata sandi petugas salah."), 401

    session.clear()
    session["admin_authenticated"] = True
    session["admin_email"] = admin_email
    return jsonify(id=admin_email, authenticated=True)


@app.post("/api/auth/account-type")
def account_type():
    data = request.get_json(silent=True) or {}
    entered_email = str(data.get("email", "")).strip()
    admin_email = os.environ.get("LACAKU_ADMIN_EMAIL", "").strip()
    is_admin_account = bool(admin_email) and hmac.compare_digest(
        entered_email.casefold(), admin_email.casefold()
    )
    return jsonify(admin=is_admin_account)


@app.get("/api/admin/session")
def admin_session():
    authenticated = session.get("admin_authenticated") is True
    return jsonify(
        authenticated=authenticated,
        id=session.get("admin_email", "") if authenticated else "",
    )


@app.post("/api/admin/logout")
def admin_logout():
    session.clear()
    return jsonify(authenticated=False)


@app.get("/qr.svg")
def qr_code():
    payload = request.args.get("data", "", type=str).strip()
    if not payload or len(payload) > 2000:
        abort(400, description="Data QR harus berisi 1 sampai 2000 karakter.")

    code = qrcode.QRCode(
        error_correction=qrcode.constants.ERROR_CORRECT_M,
        box_size=8,
        border=4,
    )
    code.add_data(payload)
    code.make(fit=True)
    image = code.make_image(
        image_factory=SvgPathImage,
        fill_color="#0F3D2E",
        back_color="#FFFFFF",
    )
    output = BytesIO()
    image.save(output)

    response = make_response(output.getvalue())
    response.headers["Content-Type"] = "image/svg+xml; charset=utf-8"
    response.headers["Cache-Control"] = "no-store"
    return response


@app.post("/api/qr-items")
def create_qr_item():
    data = request.get_json(silent=True) or {}
    title = str(data.get("title", "")).strip()
    image_data = str(data.get("image", ""))
    match = re.fullmatch(
        r"data:image/(?:jpeg|png|webp);base64,([A-Za-z0-9+/]+={0,2})",
        image_data,
    )
    if not title or len(title) > 120 or not match:
        abort(400, description="Nama barang atau foto tidak valid.")
    try:
        image_bytes = base64.b64decode(match.group(1), validate=True)
    except binascii.Error:
        abort(400, description="Data foto tidak valid.")
    if not image_bytes or len(image_bytes) > 5 * 1024 * 1024:
        abort(400, description="Ukuran foto maksimal 5 MB.")

    item_id = uuid4().hex
    with sqlite3.connect(DATABASE) as connection:
        connection.execute(
            "INSERT INTO qr_items (id, title, image_data) VALUES (?, ?, ?)",
            (item_id, title, image_data),
        )
    return jsonify(url=url_for("public_qr_item", item_id=item_id, _external=True))


@app.get("/barang/<item_id>")
def public_qr_item(item_id):
    with sqlite3.connect(DATABASE) as connection:
        connection.row_factory = sqlite3.Row
        item = connection.execute(
            "SELECT title, image_data FROM qr_items WHERE id = ?", (item_id,)
        ).fetchone()
    if item is None:
        abort(404)
    return render_template("public_item.html", item=item)


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
