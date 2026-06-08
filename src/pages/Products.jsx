import { useState } from "react";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import ProductTable from "../components/ProductTable";

function Products() {
  const [products, setProducts] = useState([
    { name: "Running Shoes", category: "Footwear", price: 2499, stock: 20 },
    { name: "Wireless Earbuds", category: "Electronics", price: 1999, stock: 8 },
    { name: "Backpack", category: "Accessories", price: 1299, stock: 15 },
  ]);

  const [showModal, setShowModal] = useState(false);

  const addProduct = (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target));

    setProducts([
      ...products,
      {
        name: data.name,
        category: data.category,
        price: data.price,
        stock: data.stock,
      },
    ]);

    setShowModal(false);
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />
      <div className="flex">
        <Sidebar />

        <div className="flex-1 p-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-800">
              Product Management
            </h2>

            <button
              onClick={() => setShowModal(true)}
              className="bg-indigo-600 text-white px-4 py-2 rounded-lg
                         hover:bg-indigo-700 transition"
            >
              + Add Product
            </button>
          </div>

         <ProductTable products={products} setProducts={setProducts} />
        </div>
      </div>

      {/* MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white p-8 rounded-2xl w-[380px] shadow-xl">
            <h3 className="text-xl font-bold mb-4 text-gray-800">
              Add New Product
            </h3>

            <form onSubmit={addProduct}>
              <input
                name="name"
                placeholder="Product Name"
                className="input"
                required
              />

              <input
                name="category"
                placeholder="Category"
                className="input"
                required
              />

              <input
                name="price"
                type="number"
                placeholder="Price"
                className="input"
                required
              />

              <input
                name="stock"
                type="number"
                placeholder="Stock"
                className="input"
                required
              />

              <div className="flex justify-end gap-3 mt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded border"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="bg-indigo-600 text-white px-4 py-2 rounded
                             hover:bg-indigo-700 transition"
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

export default Products;
