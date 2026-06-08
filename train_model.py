# train_model.py - PROPERLY FIXED

import pandas as pd
import numpy as np
import pickle
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, r2_score

df = pd.read_csv(r"C:\Users\snehi\Downloads\price pulse (2)\price pulse\data\flipkart_modified.csv")
df.columns = df.columns.str.strip()

RARITY_MAP = {"Low": 0, "Medium": 1, "High": 2}
DEMAND_MAP  = {"Low": 0, "Medium": 1, "High": 2}

if "Rarity" in df.columns:
    df["rarity_encoded"] = df["Rarity"].map(RARITY_MAP).fillna(0).astype(int)
else:
    df["rarity_encoded"] = pd.qcut(
        df.groupby("product_category_tree")["product_category_tree"].transform("count"),
        3, labels=[0,1,2]
    ).astype(int)

df["demand_encoded"] = pd.cut(
    df["overall_rating"], bins=[0, 2.5, 4, 5], labels=[0, 1, 2]
).astype(int)

# ✅ Use the actual retail price AS the cost proxy
# This way cost always matches the scale of the product
df["cost"] = df["retail_price"] * 0.55

# ✅ Competitor price slightly varied around discounted price
df["competitor_price"] = df["discounted_price"] * np.random.uniform(0.95, 1.15, len(df))

if "Stock_Level" in df.columns:
    df["stock"] = df["Stock_Level"]
else:
    df["stock"] = np.random.randint(10, 200, len(df))

# ✅ KEY FIX: Use MULTIPLIERS not fixed additions
# So a ₹10 product and ₹5000 product scale correctly
rarity_multiplier  = 1 + (df["rarity_encoded"]  * 0.08)  # +0%, +8%, +16%
demand_multiplier  = 1 + (df["demand_encoded"]   * 0.10)  # +0%, +10%, +20%
stock_discount     = 1 - np.clip(df["stock"] / 1000, 0, 0.15)  # max -15% for overstock

base = df["cost"] * 1.15 + df["competitor_price"] * 0.35

y = base * rarity_multiplier * demand_multiplier * stock_discount
y = y + np.random.normal(0, y * 0.02)  # 2% noise (also scaled!)

X = df[["cost", "stock", "competitor_price", "rarity_encoded", "demand_encoded"]]

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

model = RandomForestRegressor(n_estimators=300, random_state=42)
model.fit(X_train, y_train)

preds = model.predict(X_test)
print("MAE:", mean_absolute_error(y_test, preds))
print("R2 Score:", r2_score(y_test, preds))

with open("price_model.pkl", "wb") as f:
    pickle.dump(model, f)

print("Model saved!")