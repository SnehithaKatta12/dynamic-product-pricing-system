import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
function Dashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const [products, setProducts] = useState([
    { name: "Shoes", price: 1200, stock: 20 },
    { name: "Headphones", price: 2500, stock: 10 },
  ]);

  const [showModal, setShowModal] = useState(false);
  useEffect(() => {
    if (location.state?.updatedProduct !== undefined) {

      const updatedProducts = [...products];

      updatedProducts[location.state.index] =
        location.state.updatedProduct;

      setProducts(updatedProducts);
    }

  }, [location.state]);


const addProduct = async (e) => {
  e.preventDefault();

  const data = Object.fromEntries(new FormData(e.target));

  try {

    const payload = {
      cost: Number(data.price),
      stock: Number(data.stock),
      competitor: Number(data.price) * 1.2,
      rarity: 1,
      season: 1
    };

    const response = await axios.post(
      "http://127.0.0.1:5000/predict",
      payload
    );

    const predictedPrice = response.data.recommended_price;

    setProducts([
      ...products,
      {
        name: data.name,
        price: predictedPrice,
        stock: Number(data.stock)
      }
    ]);

    setShowModal(false);

  } catch (error) {
    console.error("Prediction failed:", error);
  }
};

  const goToPricing = (product, index) => {
    navigate("/pricing", {
      state: {
        product,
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
          onClick={() => navigate("/")}
          className="text-sm bg-slate-800 text-white px-3 py-1 rounded hover:bg-slate-900"
        >
          Logout
        </button>
      </div>

      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-2xl font-bold text-slate-700">
          Product Dashboard
        </h3>

        <button
          onClick={() => setShowModal(true)}
          className="bg-cyan-600 text-white px-4 py-2 rounded hover:bg-cyan-700"
        >
          + Add Product
        </button>
      </div>

      {/* Product Table */}
      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        <table className="w-full">
          <thead className="bg-slate-200 text-slate-700">
            <tr>
              <th className="p-3 text-left">Product</th>
              <th className="p-3">Price</th>
              <th className="p-3">Stock</th>
              <th className="p-3">Action</th>
            </tr>
          </thead>

          <tbody>
            {products.map((p, index) => (
              <tr key={index} className="border-t hover:bg-slate-50">
                <td className="p-3">{p.name}</td>
                <td className="p-3 text-center">₹{p.price}</td>
                <td className="p-3 text-center">{p.stock}</td>

                <td className="p-3 text-center">
                  <button
                    onClick={() => goToPricing(p, index)}
                    className="bg-emerald-600 text-white px-3 py-1 rounded hover:bg-emerald-700"
                  >
                    Update Price
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add Product Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
          <div className="bg-white p-8 rounded-xl w-96 shadow-lg">

            <h3 className="text-lg font-bold mb-4 text-slate-700">
              Add New Product
            </h3>

            <form onSubmit={addProduct} className="space-y-3">

              <input
                name="name"
                placeholder="Product Name"
                className="w-full border border-gray-300 p-2 rounded"
                required
              />

              <input
                name="price"
                type="number"
                placeholder="Price"
                className="w-full border border-gray-300 p-2 rounded"
                required
              />

              <input
                name="stock"
                type="number"
                placeholder="Stock"
                className="w-full border border-gray-300 p-2 rounded"
                required
              />

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 border rounded"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="bg-cyan-600 text-white px-4 py-2 rounded hover:bg-cyan-700"
                >
                  Add
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}

export default Dashboard;