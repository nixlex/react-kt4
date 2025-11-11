import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import StarRating from './StarRating';
import './ProductsList.css';

const ProductsList = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const response = await fetch('https://fakestoreapi.com/products');
                if (!response.ok) {
                    throw new Error('Ошибка загрузки товаров');
                }
                const data = await response.json();
                setProducts(data);
                setLoading(false);
            } catch (err) {
                setError(err.message);
                setLoading(false);
            }
        };

        fetchProducts();
    }, []);

    if (loading) {
        return <div className="loading">Загрузка товаров...</div>;
    }

    if (error) {
        return <div className="error">Ошибка: {error}</div>;
    }

    return (
        <div className="products-container">
            <h1 className="products-title">Все товары</h1>
            <div className="products-grid">
                {products.map((product) => (
                    <div key={product.id} className="product-card">
                        <div className="product-image-container">
                            <img
                                src={product.image}
                                alt={product.title}
                                className="product-image"
                            />
                        </div>
                        <div className="product-info">
                            <Link to={`/product/${product.id}`} className="product-title-link">
                                <h2 className="product-title">{product.title}</h2>
                            </Link>
                            <StarRating rating={product.rating.rate} />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ProductsList;
