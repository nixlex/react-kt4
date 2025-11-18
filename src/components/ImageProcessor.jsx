import React, { useRef, useState, useEffect } from 'react';
import './ImageProcessor.css';

const ImageProcessor = () => {
    const fileInputRef = useRef(null);
    const canvasRef = useRef(null);
    const originalImageRef = useRef(null);
    const [image, setImage] = useState(null);
    const [filter, setFilter] = useState('none');
    const [brightness, setBrightness] = useState(100);
    const [contrast, setContrast] = useState(100);
    const [saturation, setSaturation] = useState(100);
    const [scale, setScale] = useState(100);
    const [cropMode, setCropMode] = useState(false);
    const [cropStart, setCropStart] = useState(null);
    const [cropEnd, setCropEnd] = useState(null);
    const [isDragging, setIsDragging] = useState(false);

    const handleFileSelect = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            const img = new Image();
            img.onload = () => {
                originalImageRef.current = img;
                setImage(event.target.result);
                drawImage(img);
            };
            img.src = event.target.result;
        };
        reader.readAsDataURL(file);
    };

    const drawImage = (img = originalImageRef.current) => {
        if (!img || !canvasRef.current) return;

        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        
        const scaleFactor = scale / 100;
        canvas.width = img.width * scaleFactor;
        canvas.height = img.height * scaleFactor;

        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        applyFilters(ctx, canvas);
    };

    const applyFilters = (ctx, canvas) => {
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;

        if (filter === 'grayscale') {
            for (let i = 0; i < data.length; i += 4) {
                const gray = data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114;
                data[i] = gray;
                data[i + 1] = gray;
                data[i + 2] = gray;
            }
        } else if (filter === 'sepia') {
            for (let i = 0; i < data.length; i += 4) {
                const r = data[i];
                const g = data[i + 1];
                const b = data[i + 2];
                data[i] = Math.min(255, (r * 0.393) + (g * 0.769) + (b * 0.189));
                data[i + 1] = Math.min(255, (r * 0.349) + (g * 0.686) + (b * 0.168));
                data[i + 2] = Math.min(255, (r * 0.272) + (g * 0.534) + (b * 0.131));
            }
        } else if (filter === 'invert') {
            for (let i = 0; i < data.length; i += 4) {
                data[i] = 255 - data[i];
                data[i + 1] = 255 - data[i + 1];
                data[i + 2] = 255 - data[i + 2];
            }
        } else if (filter === 'blur') {
            const tempData = new Uint8ClampedArray(data);
            for (let y = 1; y < canvas.height - 1; y++) {
                for (let x = 1; x < canvas.width - 1; x++) {
                    const idx = (y * canvas.width + x) * 4;
                    let r = 0, g = 0, b = 0;
                    for (let dy = -1; dy <= 1; dy++) {
                        for (let dx = -1; dx <= 1; dx++) {
                            const nIdx = ((y + dy) * canvas.width + (x + dx)) * 4;
                            r += tempData[nIdx];
                            g += tempData[nIdx + 1];
                            b += tempData[nIdx + 2];
                        }
                    }
                    data[idx] = r / 9;
                    data[idx + 1] = g / 9;
                    data[idx + 2] = b / 9;
                }
            }
        }

        const brightnessFactor = brightness / 100;
        const contrastFactor = contrast / 100;
        const contrastAdjust = (1 - contrastFactor) * 128;

        for (let i = 0; i < data.length; i += 4) {
            data[i] = Math.min(255, Math.max(0, data[i] * brightnessFactor));
            data[i + 1] = Math.min(255, Math.max(0, data[i + 1] * brightnessFactor));
            data[i + 2] = Math.min(255, Math.max(0, data[i + 2] * brightnessFactor));

            data[i] = Math.min(255, Math.max(0, (data[i] - 128) * contrastFactor + 128 + contrastAdjust));
            data[i + 1] = Math.min(255, Math.max(0, (data[i + 1] - 128) * contrastFactor + 128 + contrastAdjust));
            data[i + 2] = Math.min(255, Math.max(0, (data[i + 2] - 128) * contrastFactor + 128 + contrastAdjust));
        }

        if (saturation !== 100) {
            const satFactor = saturation / 100;
            for (let i = 0; i < data.length; i += 4) {
                const gray = data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114;
                data[i] = Math.min(255, Math.max(0, gray + (data[i] - gray) * satFactor));
                data[i + 1] = Math.min(255, Math.max(0, gray + (data[i + 1] - gray) * satFactor));
                data[i + 2] = Math.min(255, Math.max(0, gray + (data[i + 2] - gray) * satFactor));
            }
        }

        ctx.putImageData(imageData, 0, 0);

        if (cropMode && cropStart && cropEnd) {
            ctx.strokeStyle = '#00ff00';
            ctx.lineWidth = 2;
            ctx.setLineDash([5, 5]);
            const x = Math.min(cropStart.x, cropEnd.x);
            const y = Math.min(cropStart.y, cropEnd.y);
            const width = Math.abs(cropEnd.x - cropStart.x);
            const height = Math.abs(cropEnd.y - cropStart.y);
            ctx.strokeRect(x, y, width, height);
            ctx.setLineDash([]);
        }
    };

    const handleCanvasMouseDown = (e) => {
        if (!cropMode || !canvasRef.current) return;
        const rect = canvasRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        setCropStart({ x, y });
        setCropEnd({ x, y });
        setIsDragging(true);
    };

    const handleCanvasMouseMove = (e) => {
        if (!cropMode || !isDragging || !canvasRef.current) return;
        const rect = canvasRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        setCropEnd({ x, y });
        drawImage();
    };

    const handleCanvasMouseUp = () => {
        setIsDragging(false);
    };

    const applyCrop = () => {
        if (!cropStart || !cropEnd || !originalImageRef.current || !canvasRef.current) return;

        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        const scaleFactor = scale / 100;

        const x = Math.min(cropStart.x, cropEnd.x) / scaleFactor;
        const y = Math.min(cropStart.y, cropEnd.y) / scaleFactor;
        const width = Math.abs(cropEnd.x - cropStart.x) / scaleFactor;
        const height = Math.abs(cropEnd.y - cropStart.y) / scaleFactor;

        const croppedCanvas = document.createElement('canvas');
        croppedCanvas.width = width;
        croppedCanvas.height = height;
        const croppedCtx = croppedCanvas.getContext('2d');

        croppedCtx.drawImage(
            originalImageRef.current,
            x, y, width, height,
            0, 0, width, height
        );

        const img = new Image();
        img.onload = () => {
            originalImageRef.current = img;
            drawImage(img);
            setCropMode(false);
            setCropStart(null);
            setCropEnd(null);
        };
        img.src = croppedCanvas.toDataURL();
    };

    const resetFilters = () => {
        setFilter('none');
        setBrightness(100);
        setContrast(100);
        setSaturation(100);
        setScale(100);
        if (originalImageRef.current) {
            drawImage(originalImageRef.current);
        }
    };

    const saveImage = () => {
        if (!canvasRef.current) return;
        const link = document.createElement('a');
        link.download = 'processed-image.png';
        link.href = canvasRef.current.toDataURL();
        link.click();
    };

    useEffect(() => {
        if (originalImageRef.current) {
            drawImage();
        }
    }, [filter, brightness, contrast, saturation, scale, cropMode, cropStart, cropEnd]);

    return (
        <div className="image-processor-container">
            <h2>Обработка Изображений</h2>

            <div className="file-upload-section">
                <label className="file-upload-btn">
                    📁 Загрузить изображение
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleFileSelect}
                        style={{ display: 'none' }}
                    />
                </label>
                {image && (
                    <button className="reset-btn" onClick={resetFilters}>
                        🔄 Сбросить
                    </button>
                )}
            </div>

            {image && (
                <>
                    <div className="image-controls">
                        <div className="control-section">
                            <h3>Фильтры</h3>
                            <select
                                value={filter}
                                onChange={(e) => setFilter(e.target.value)}
                                className="filter-select"
                            >
                                <option value="none">Без фильтра</option>
                                <option value="grayscale">Черно-белое</option>
                                <option value="sepia">Сепия</option>
                                <option value="invert">Инверсия</option>
                                <option value="blur">Размытие</option>
                            </select>
                        </div>

                        <div className="control-section">
                            <h3>Коррекция</h3>
                            <div className="slider-control">
                                <label>Яркость: {brightness}%</label>
                                <input
                                    type="range"
                                    min="0"
                                    max="200"
                                    value={brightness}
                                    onChange={(e) => setBrightness(parseInt(e.target.value))}
                                />
                            </div>
                            <div className="slider-control">
                                <label>Контраст: {contrast}%</label>
                                <input
                                    type="range"
                                    min="0"
                                    max="200"
                                    value={contrast}
                                    onChange={(e) => setContrast(parseInt(e.target.value))}
                                />
                            </div>
                            <div className="slider-control">
                                <label>Насыщенность: {saturation}%</label>
                                <input
                                    type="range"
                                    min="0"
                                    max="200"
                                    value={saturation}
                                    onChange={(e) => setSaturation(parseInt(e.target.value))}
                                />
                            </div>
                        </div>

                        <div className="control-section">
                            <h3>Размер</h3>
                            <div className="slider-control">
                                <label>Масштаб: {scale}%</label>
                                <input
                                    type="range"
                                    min="10"
                                    max="200"
                                    value={scale}
                                    onChange={(e) => setScale(parseInt(e.target.value))}
                                />
                            </div>
                        </div>

                        <div className="control-section">
                            <h3>Обрезка</h3>
                            <button
                                className={`crop-btn ${cropMode ? 'active' : ''}`}
                                onClick={() => {
                                    setCropMode(!cropMode);
                                    setCropStart(null);
                                    setCropEnd(null);
                                }}
                            >
                                {cropMode ? '✂️ Отменить обрезку' : '✂️ Обрезать'}
                            </button>
                            {cropMode && cropStart && cropEnd && (
                                <button className="apply-crop-btn" onClick={applyCrop}>
                                    ✓ Применить обрезку
                                </button>
                            )}
                        </div>

                        <div className="control-section">
                            <button className="save-btn" onClick={saveImage}>
                                💾 Сохранить изображение
                            </button>
                        </div>
                    </div>

                    <div className="canvas-container">
                        <canvas
                            ref={canvasRef}
                            className="image-canvas"
                            onMouseDown={handleCanvasMouseDown}
                            onMouseMove={handleCanvasMouseMove}
                            onMouseUp={handleCanvasMouseUp}
                            onMouseLeave={handleCanvasMouseUp}
                            style={{ cursor: cropMode ? 'crosshair' : 'default' }}
                        />
                    </div>
                </>
            )}
        </div>
    );
};

export default ImageProcessor;
