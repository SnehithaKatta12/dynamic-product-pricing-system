# app.py - PROPERLY FIXED

from flask import Flask, request, jsonify
from flask_cors import CORS
import pickle
import numpy as np

app = Flask(__name__)
CORS(app)

with open("price_model.pkl", "rb") as f:
    model = pickle.load(f)

# Map whatever the frontend sends → numeric value
RARITY_MAP = {
    "Low": 0,      "Low Rarity": 0,
    "Medium": 1,   "Medium Rarity": 1,
    "High": 2,     "High Rarity": 2
}

DEMAND_MAP = {
    "Low": 0,      "Low Demand": 0,
    "Medium": 1,   "Medium Demand": 1,   "Normal Demand": 1,   "Normal": 1,
    "High": 2,     "High Demand": 2
}

@app.route("/predict", methods=["POST"])
def predict_price():
    data = request.json

    cost             = float(data["cost"])
    stock            = float(data["stock"])
    competitor_price = float(data["competitor"])
    rarity           = RARITY_MAP.get(data["rarity"], 0)
    demand           = DEMAND_MAP.get(data["season"], 1)

    rarity_multiplier = 1.0 + (rarity * 0.08)
    demand_multiplier = 1.0 + (demand * 0.10)
    stock_factor      = 1.0 - min(stock / 1000, 0.15)

    formula_price = (
        (cost * 1.15 + competitor_price * 0.35)
        * rarity_multiplier
        * demand_multiplier
        * stock_factor
    )

    features = np.array([[cost, stock, competitor_price, rarity, demand]])
    ml_base = float(model.predict(features)[0])
    ml_price = ml_base * rarity_multiplier * demand_multiplier * stock_factor

    if cost >= 300:
        recommended_price = ml_price
    else:
        recommended_price = formula_price

    # Floor 1: always cover cost + 5% margin
    recommended_price = max(recommended_price, cost * 1.05)

    # ✅ Floor 2: real market rule
    # High demand → price AT or ABOVE competitor
    # Low demand  → can go slightly below competitor to attract buyers
    if demand == 2:  # High demand
        recommended_price = max(recommended_price, competitor_price * 1.05)
    elif demand == 1:  # Medium demand
        recommended_price = max(recommended_price, competitor_price * 0.98)
    else:  # Low demand
        recommended_price = max(recommended_price, competitor_price * 0.90)

    return jsonify({
        "recommended_price": round(recommended_price, 2)
    })


@app.route("/update_product", methods=["POST"])
def update_product():
    data = request.json
    return jsonify({
        "message": "Product updated successfully",
        "updated_price": data["price"],
        "updated_stock": data["stock"]
    })

if __name__ == "__main__":
    app.run(debug=True)