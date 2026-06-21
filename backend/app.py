from flask import Flask, send_from_directory
import os
import mimetypes

# Ensure JS modules are served with the correct MIME type
mimetypes.add_type('application/javascript', '.js')
mimetypes.add_type('text/css', '.css')

# Point Flask to the 'static' folder where Vite will output the build
app = Flask(__name__, static_folder="static", static_url_path="")

@app.route("/")
def index():
    # Serve the main index.html
    return send_from_directory(app.static_folder, "index.html")

@app.route("/<path:path>")
def serve_static(path):
    # Serve bundled CSS and JS files
    file_path = os.path.join(app.static_folder, path)
    if os.path.exists(file_path):
        return send_from_directory(app.static_folder, path)
    # Fallback to index.html for SPA routing
    return send_from_directory(app.static_folder, "index.html")

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000)