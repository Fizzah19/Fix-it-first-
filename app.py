import json
from pathlib import Path

from flask import Flask, jsonify, render_template, request

# Create Flask application
app = Flask(__name__)

# Get the project folder location
BASE_DIR = Path(__file__).resolve().parent

# Folder containing the five JSON files
DATA_DIR = BASE_DIR / "data"


# Five problems supported by the website
problems = [
    {
        "id": 1,
        "name": "Laptop Running Slow",
        "category": "Laptop",
        "slug": "laptop",
    },
    {
        "id": 2,
        "name": "Phone Storage Full",
        "category": "Phone",
        "slug": "phone",
    },
    {
        "id": 3,
        "name": "Wi-Fi Not Working",
        "category": "Internet",
        "slug": "wifi",
    },
    {
        "id": 4,
        "name": "Printer Not Printing",
        "category": "Printer",
        "slug": "printer",
    },
    {
        "id": 5,
        "name": "File Won't Open",
        "category": "Files",
        "slug": "files",
    },
]


# Connect each category to its JSON file
PROBLEM_FILES = {
    "laptop": "laptop_slow.json",
    "phone": "phone_storage.json",
    "wifi": "wifi_problem.json",
    "printer": "printer_problem.json",
    "files": "file_wont_open.json",
}


def load_tree(category: str) -> dict:
    json_file = DATA_DIR / PROBLEM_FILES[category]
    with open(json_file, "r", encoding="utf-8") as file:
        return json.load(file)


def format_node(step: dict) -> dict:
    if step.get("type") == "question":
        options = []
        if "yes" in step:
            options.append({"label": "Yes", "value": "yes"})
        if "no" in step:
            options.append({"label": "No", "value": "no"})
        return {
            "id": step["id"],
            "type": "question",
            "question": step["question"],
            "options": options,
        }

    instructions = list(step.get("instructions", []))
    if not instructions and "message" in step:
        instructions = [step["message"]]

    return {
        "id": step["id"],
        "type": "solution",
        "title": step.get("title", "Solution"),
        "cause": step.get("cause"),
        "instructions": instructions,
        "status": step.get("status"),
    }


# Homepage route
@app.route("/")
def home():
    return render_template("index.html")


# Test API endpoint
@app.route("/api/test")
def test():
    return jsonify({
        "status": "success",
        "message": "Fix It First Backend is working!",
    })


# API endpoint to get all five problems
@app.route("/api/problems")
def get_problems():
    return jsonify(problems)


# API endpoint to get a problem by ID or category slug
@app.route("/api/problems/<string:problem>")
def get_problem(problem):

    # If the requested value is a number, return the problem summary
    if problem.isdigit():

        problem_id = int(problem)

        selected_problem = next(
            (p for p in problems if p["id"] == problem_id),
            None,
        )

        if selected_problem is None:
            return jsonify({
                "error": "Problem not found",
            }), 404

        return jsonify(selected_problem)

    # Otherwise, treat it as a category slug
    if problem not in PROBLEM_FILES:
        return jsonify({
            "error": "Problem category not found",
        }), 404

    # Get the corresponding JSON file
    json_file = DATA_DIR / PROBLEM_FILES[problem]

    try:
        with open(json_file, "r", encoding="utf-8") as file:
            problem_data = json.load(file)

        return jsonify(problem_data)

    except FileNotFoundError:
        return jsonify({
            "error": "The JSON file for this problem was not found.",
        }), 500

    except json.JSONDecodeError:
        return jsonify({
            "error": "The JSON file contains invalid JSON.",
        }), 500

    except OSError:
        return jsonify({
            "error": "Unable to read the problem JSON file.",
        }), 500


# Start a troubleshooting session for a category
@app.route("/api/start/<string:category>", methods=["GET"])
def start_diagnosis(category):
    if category not in PROBLEM_FILES:
        return jsonify({"error": "Problem category not found"}), 404

    try:
        tree = load_tree(category)
    except (FileNotFoundError, json.JSONDecodeError, OSError):
        return jsonify({"error": "Unable to load problem data"}), 500

    steps_by_id = {step["id"]: step for step in tree.get("steps", [])}
    start_id = tree.get("start")
    start_step = steps_by_id.get(start_id)

    if not start_step:
        return jsonify({"error": "Starting step not found"}), 500

    return jsonify({
        "step_id": start_id,
        "node": format_node(start_step),
    })


# Advance to the next step based on the user's answer
@app.route("/api/next", methods=["POST"])
def next_step():
    payload = request.get_json(silent=True) or {}
    category = payload.get("category")
    step_id = payload.get("step_id")
    answer = payload.get("answer")

    if category not in PROBLEM_FILES:
        return jsonify({"error": "Problem category not found"}), 404

    try:
        tree = load_tree(category)
    except (FileNotFoundError, json.JSONDecodeError, OSError):
        return jsonify({"error": "Unable to load problem data"}), 500

    steps_by_id = {step["id"]: step for step in tree.get("steps", [])}
    current_step = steps_by_id.get(step_id)

    if not current_step:
        return jsonify({"error": "Current step not found"}), 400

    if current_step.get("type") == "question":
        if answer not in ("yes", "no") or answer not in current_step:
            return jsonify({"error": "Invalid answer"}), 400
        next_id = current_step[answer]
    else:
        next_id = current_step.get("next")

    next_node = steps_by_id.get(next_id)
    if not next_node:
        return jsonify({"error": "Next step not found"}), 400

    return jsonify({
        "step_id": next_id,
        "node": format_node(next_node),
    })

if __name__ == "__main__":
    app.run(debug=True)
