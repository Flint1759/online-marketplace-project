from pathlib import Path
import secrets
import os
from flask import Flask
from models import initialize
from controllers import web

ROOT = Path(__file__).resolve().parent


def create_app(path=None):
    app = Flask(__name__)
    app.config.update(
        SECRET_KEY=os.getenv("SECRET_KEY") or secrets.token_hex(32),
        DATABASE=path or ROOT / "market.db",
        MAX_CONTENT_LENGTH=6 * 1024 * 1024,
        SESSION_COOKIE_SAMESITE="Lax",
    )
    initialize(app.config["DATABASE"])
    app.register_blueprint(web)
    return app


if __name__ == "__main__":
    create_app().run(port=5000)
