"""Minimal Python/Flask integration example serving web-themes dist/ files."""
from pathlib import Path
from flask import Flask, render_template, send_from_directory

REPO_ROOT = Path(__file__).resolve().parents[2]
app = Flask(__name__)


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/vendor/web-themes/<path:filename>")
def web_themes_asset(filename: str):
    return send_from_directory(REPO_ROOT / "dist", filename)


if __name__ == "__main__":
    app.run(debug=False, port=5000)
