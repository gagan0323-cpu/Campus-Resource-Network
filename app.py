from flask import Flask, send_from_directory

# Serve the HTML, CSS, and JavaScript files kept beside this Flask entry point.
app = Flask(__name__, static_folder=".", static_url_path="")

ROOMS = [
    {"id": 1, "name": "Study Room 1", "location": "Library", "capacity": 4, "features": ["whiteboard"]},
    {"id": 2, "name": "Lab 204", "location": "IT Block", "capacity": 30, "features": ["computers", "projector"]},
    {"id": 3, "name": "Classroom 101", "location": "Main Block", "capacity": 60, "features": ["projector"]},
    {"id": 4, "name": "Seminar Hall", "location": "Main Block", "capacity": 100, "features": ["projector", "microphone"]},
]


@app.route("/")
def home():
    return send_from_directory(app.root_path, "index.html")


@app.route("/api/rooms")
def list_rooms():
    return {"rooms": ROOMS}


if __name__ == "__main__":
    app.run(debug=True)
