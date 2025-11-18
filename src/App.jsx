import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom';
import ProductsList from './components/ProductsList';
import ProductDetail from './components/ProductDetail';
import NotFoundPage from './components/NotFoundPage';
import AudioVideoPlayer from './components/AudioVideoPlayer';
import CanvasAnimation from './components/CanvasAnimation';
import ImageProcessor from './components/ImageProcessor';
import './App.css';

function App() {
    return (
        <BrowserRouter basename={import.meta.env.BASE_URL}>
            <div className="App">
                <nav className="main-nav">
                    <Link to="/media">Аудио/Видео</Link>
                    <Link to="/canvas">Canvas Анимация</Link>
                    <Link to="/images">Обработка Изображений</Link>
                    <Link to="/products">Товары</Link>
                </nav>
                <Routes>
                    <Route path="/" element={<Navigate to="/media" replace />} />
                    <Route path="/media" element={<AudioVideoPlayer />} />
                    <Route path="/canvas" element={<CanvasAnimation />} />
                    <Route path="/images" element={<ImageProcessor />} />
                    <Route path="/products" element={<ProductsList />} />
                    <Route path="/product/:id" element={<ProductDetail />} />
                    <Route path="*" element={<NotFoundPage />} />
                </Routes>
            </div>
        </BrowserRouter>
    );
}

export default App;
