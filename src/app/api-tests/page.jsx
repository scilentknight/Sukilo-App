"use client";

import { useEffect, useState } from "react";

import {
  listProducts,
  getProduct,
  getProductByGtin,
} from "@/services/product.service";
import { listCategories } from "@/services/category.service";

export default function ApiTestPage() {
  const [products, setProducts] = useState([]);
  const [product, setProduct] = useState(null);
  const [gtinProduct, setGtinProduct] = useState(null);

  const [categories, setCategories] = useState([]);

  const productId = "4";
  const gtin = "00885170364912";

  useEffect(() => {
    async function fetchData() {
      try {
        const productsData = await listProducts();
        setProducts(productsData);

        const productData = await getProduct(productId);
        setProduct(productData);

        const gtinData = await getProductByGtin(gtin);
        setGtinProduct(gtinData);

        const categoriesData = await listCategories();
        setCategories(categoriesData);
      } catch (error) {
        console.error(error);
      }
    }

    fetchData();
  }, []);

  return (
    <div className="space-y-6 p-6">
      <div>
        <h2 className="mb-3 text-xl font-bold">List Products</h2>
        <pre className="overflow-auto rounded bg-gray-900 p-4 text-green-400">
          {JSON.stringify(products, null, 2)}
        </pre>
      </div>

      <div>
        <h2 className="mb-3 text-xl font-bold">Get Product By ID</h2>
        <pre className="overflow-auto rounded bg-gray-900 p-4 text-green-400">
          {JSON.stringify(product, null, 2)}
        </pre>
      </div>

      <div>
        <h2 className="mb-3 text-xl font-bold">Get Product By GTIN</h2>
        <pre className="overflow-auto rounded bg-gray-900 p-4 text-green-400">
          {JSON.stringify(gtinProduct, null, 2)}
        </pre>
      </div>

      <div>
        <h2 className="mb-3 text-xl font-bold">List Categories</h2>
        <pre className="overflow-auto rounded bg-gray-900 p-4 text-green-400">
          {JSON.stringify(categories, null, 2)}
        </pre>
      </div>
    </div>
  );
}
