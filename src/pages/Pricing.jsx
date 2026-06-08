import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";

function Pricing() {

  const navigate = useNavigate();
  const location = useLocation();

  const { product, index } = location.state || {};

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const formData = Object.fromEntries(new FormData(e.target));

    const payload = {
      cost: Number(formData.cost),
      stock: Number(formData.stock),
      competitor: Number(formData.competitor),
      rarity: Number(formData.rarity),
      season: Number(formData.season),
    };

    try {
      const response = await axios.post(
        "http://127.0.0.1:5000/predict",
        payload
      );

      setResult({
        finalPrice: response.data.recommended_price,
      });

    } catch (error) {
      console.error(error);
      alert("Error connecting to backend");
    }

    setLoading(false);
  };

  const applyPrice = () => {

    const updatedProduct = {
      ...product,
      price: result.finalPrice,
      stock: product.stock - 1
    };

    navigate("/dashboard", {
      state: {
        updatedProduct,
        index
      }
    });
  };

  return (
    <div className="min-h-screen bg-slate-100 p-8">

      {/* Navbar */}
      <div className="bg-white p-4 rounded-lg shadow mb-6 flex justify-between items-center">
        <h2 className="text-xl font-bold text-slate-800">Price Pulse</h2>

        <button
          onClick={() => navigate("/dashboard")}
          className="bg-slate-800 text-white px-3 py-1 rounded hover:bg-slate-900"
        >
          Back
        </button>
      </div>

      <h3 className="text-2xl font-bold text-slate-700 mb-6">
        Dynamic Pricing
      </h3>

      <div className="flex gap-10">

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="bg-white p-8 rounded-xl shadow-lg w-96"
        >

          <h4 className="text-lg font-bold mb-4 text-slate-700">
            Pricing Parameters
          </h4>

          <input name="cost" type="number" placeholder="Manufacturing Cost"
            className="w-full border p-2 rounded mb-3" required />

          <input name="stock" type="number" placeholder="Current Stock"
            className="w-full border p-2 rounded mb-3" required />

          <input name="competitor" type="number" placeholder="Competitor Price"
            className="w-full border p-2 rounded mb-3" required />

          <select name="rarity" className="w-full border p-2 rounded mb-3">
            <option value="0">Low Rarity</option>
            <option value="1">Medium Rarity</option>
            <option value="2">High Rarity</option>
          </select>

          <select name="season" className="w-full border p-2 rounded mb-5">
            <option value="0">Low Demand</option>
            <option value="1">Normal Demand</option>
            <option value="2">High Demand</option>
          </select>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-cyan-600 text-white py-2 rounded"
          >
            {loading ? "Calculating..." : "Get Recommended Price"}
          </button>

        </form>

        {/* Result */}
        {result && (
          <div className="bg-white p-8 rounded-xl shadow-lg w-80">

            <h4 className="text-lg font-bold mb-4 text-slate-700">
              ML Recommended Price
            </h4>

            <h2 className="text-2xl font-bold text-emerald-600 mb-4">
              ₹{result.finalPrice}
            </h2>

            <button
              onClick={applyPrice}
              className="bg-emerald-600 text-white px-4 py-2 rounded"
            >
              Apply Price
            </button>

          </div>
        )}

      </div>

    </div>
  );
}

export default Pricing;