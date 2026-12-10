from flask import Flask, render_template

app = Flask(__name__)


@app.get("/")
def home():
    """Render the LacakU single-page experience from its template partials."""
    return render_template("index.html")

app.run(host="0.0.0.0", port=5000, debug=True)

if __name__ == "__main__":
    app.run(debug=True)
