import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import StarRating from './StarRating';
import './ProductDetail.css';

const ProductDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                const response = await fetch(`https://fakestoreapi.com/products/${id}`);
                if (!response.ok) {
                    throw new Error('Товар не найден');
                }
                const data = await response.json();
                setProduct(data);
                setLoading(false);
            } catch (err) {
                setError(err.message);
                setLoading(false);
            }
        };

        fetchProduct();
    }, [id]);

    const handleBack = () => {
        navigate(-1);
    };

    if (loading) {
        return <div className="loading">Загрузка товара...</div>;
    }

    if (error || !product) {
        return (
            <div className="error-container">
                <div className="error">Ошибка: {error || 'Товар не найден'}</div>
                <button onClick={handleBack} className="back-button">
                    Назад
                </button>
            </div>
        );
    }

    return (
        <div className="product-detail-container">
            <button onClick={handleBack} className="back-button">
                ← Назад
            </button>
            <div className="product-detail">
                <div className="product-detail-image-container">
                    <img
                        src={product.image}
                        alt={product.title}
                        className="product-detail-image"
                    />
                </div>
                <div className="product-detail-info">
                    <h1 className="product-detail-title">{product.title}</h1>
                    <div className="product-detail-price">${product.price}</div>
                    <StarRating rating={product.rating.rate} />
                    <div className="product-detail-description">
                        <h3>Описание:</h3>
                        <p>{product.description}</p>
                    </div>
                    <div className="product-detail-meta">
                        <div className="meta-item">
                            <span className="meta-label">Категория:</span>
                            <span className="meta-value">{product.category}</span>
                        </div>
                        <div className="meta-item">
                            <span className="meta-label">Количество отзывов:</span>
                            <span className="meta-value">{product.rating.count}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProductDetail;
