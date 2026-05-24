from flask import Flask, send_from_directory
import os

# Point Flask to the 'static' folder where Vite will output the build
app = Flask(__name__, static_folder="static")

@app.route("/")
def index():
    # Serve the main index.html
    return send_from_directory(app.static_folder, "index.html")

@app.route("/<path:path>")
def serve_static(path):
    # Serve bundled CSS and JS files
    if os.path.exists(os.path.join(app.static_folder, path)):
        return send_from_directory(app.static_folder, path)
    return "Not Found", 404

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000)