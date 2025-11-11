import React from 'react';
import { Link } from 'react-router-dom';
import './NotFoundPage.css';

const NotFoundPage = () => {
    return (
        <div className="not-found-container">
            <div className="not-found-content">
                <h1 className="not-found-title">404</h1>
                <h2 className="not-found-subtitle">Страница не найдена</h2>
                <p className="not-found-text">
                    К сожалению, запрашиваемая страница не существует.
                </p>
                <Link to="/products" className="not-found-button">
                    Перейти к списку товаров
                </Link>
            </div>
        </div>
    );
};

export default NotFoundPage;
