import React, { useRef, useEffect, useState } from 'react';
import './CanvasAnimation.css';

const CanvasAnimation = () => {
    const canvasRef = useRef(null);
    const animationFrameRef = useRef(null);
    const [isAnimating, setIsAnimating] = useState(false);
    const [particleCount, setParticleCount] = useState(50);
    const [speed, setSpeed] = useState(2);
    const [color, setColor] = useState('#007bff');
    const [drawingMode, setDrawingMode] = useState('particles');

    const particlesRef = useRef([]);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        canvas.width = 800;
        canvas.height = 500;

        const initParticles = () => {
            particlesRef.current = [];
            for (let i = 0; i < particleCount; i++) {
                particlesRef.current.push({
                    x: Math.random() * canvas.width,
                    y: Math.random() * canvas.height,
                    vx: (Math.random() - 0.5) * speed,
                    vy: (Math.random() - 0.5) * speed,
                    radius: Math.random() * 3 + 2,
                });
            }
        };

        initParticles();

        const drawParticles = () => {
            const particles = particlesRef.current;
            
            for (let i = 0; i < particles.length; i++) {
                const p1 = particles[i];
                
                p1.x += p1.vx;
                p1.y += p1.vy;

                if (p1.x < 0 || p1.x > canvas.width) p1.vx *= -1;
                if (p1.y < 0 || p1.y > canvas.height) p1.vy *= -1;

                p1.x = Math.max(0, Math.min(canvas.width, p1.x));
                p1.y = Math.max(0, Math.min(canvas.height, p1.y));

                for (let j = i + 1; j < particles.length; j++) {
                    const p2 = particles[j];
                    const dx = p1.x - p2.x;
                    const dy = p1.y - p2.y;
                    const distance = Math.sqrt(dx * dx + dy * dy);

                    if (distance < 100) {
                        ctx.strokeStyle = color;
                        ctx.globalAlpha = 1 - distance / 100;
                        ctx.lineWidth = 1;
                        ctx.beginPath();
                        ctx.moveTo(p1.x, p1.y);
                        ctx.lineTo(p2.x, p2.y);
                        ctx.stroke();
                        ctx.globalAlpha = 1;
                    }
                }

                ctx.fillStyle = color;
                ctx.beginPath();
                ctx.arc(p1.x, p1.y, p1.radius, 0, Math.PI * 2);
                ctx.fill();
            }
        };

        const drawBouncingBalls = () => {
            const particles = particlesRef.current;
            
            for (let i = 0; i < particles.length; i++) {
                const p = particles[i];
                
                p.x += p.vx * speed;
                p.y += p.vy * speed;

                if (p.x - p.radius < 0 || p.x + p.radius > canvas.width) {
                    p.vx *= -1;
                    p.x = Math.max(p.radius, Math.min(canvas.width - p.radius, p.x));
                }
                if (p.y - p.radius < 0 || p.y + p.radius > canvas.height) {
                    p.vy *= -1;
                    p.y = Math.max(p.radius, Math.min(canvas.height - p.radius, p.y));
                }

                const gradient = ctx.createRadialGradient(
                    p.x - p.radius / 3,
                    p.y - p.radius / 3,
                    0,
                    p.x,
                    p.y,
                    p.radius
                );
                gradient.addColorStop(0, '#ffffff');
                gradient.addColorStop(1, color);
                
                ctx.fillStyle = gradient;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
                ctx.fill();
                ctx.strokeStyle = color;
                ctx.lineWidth = 2;
                ctx.stroke();
            }
        };

        const drawSpiral = () => {
            const time = Date.now() * 0.001;
            const centerX = canvas.width / 2;
            const centerY = canvas.height / 2;

            ctx.strokeStyle = color;
            ctx.lineWidth = 2;
            ctx.beginPath();

            for (let i = 0; i < 500; i++) {
                const angle = i * 0.1 + time * speed;
                const radius = i * 0.5;
                const x = centerX + Math.cos(angle) * radius;
                const y = centerY + Math.sin(angle) * radius;

                if (i === 0) {
                    ctx.moveTo(x, y);
                } else {
                    ctx.lineTo(x, y);
                }
            }

            ctx.stroke();

            const pointAngle = time * speed * 2;
            const pointRadius = 200;
            const pointX = centerX + Math.cos(pointAngle) * pointRadius;
            const pointY = centerY + Math.sin(pointAngle) * pointRadius;

            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.arc(pointX, pointY, 8, 0, Math.PI * 2);
            ctx.fill();
        };

        const draw = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            if (drawingMode === 'particles') {
                drawParticles();
            } else if (drawingMode === 'bouncing') {
                drawBouncingBalls();
            } else if (drawingMode === 'spiral') {
                drawSpiral();
            }

            if (isAnimating) {
                animationFrameRef.current = requestAnimationFrame(draw);
            }
        };

        if (isAnimating) {
            animationFrameRef.current = requestAnimationFrame(draw);
        }

        return () => {
            if (animationFrameRef.current) {
                cancelAnimationFrame(animationFrameRef.current);
            }
        };
    }, [isAnimating, particleCount, speed, color, drawingMode]);

    const toggleAnimation = () => {
        setIsAnimating(!isAnimating);
    };

    const clearCanvas = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);
    };

    return (
        <div className="canvas-animation-container">
            <h2>Графика и Анимация на Canvas</h2>
            
            <div className="canvas-controls">
                <button 
                    className={`control-btn ${isAnimating ? 'active' : ''}`}
                    onClick={toggleAnimation}
                >
                    {isAnimating ? '⏸️ Остановить' : '▶️ Запустить'}
                </button>
                
                <button 
                    className="control-btn"
                    onClick={clearCanvas}
                >
                    🗑️ Очистить
                </button>

                <div className="control-group">
                    <label>Режим анимации:</label>
                    <select
                        value={drawingMode}
                        onChange={(e) => setDrawingMode(e.target.value)}
                    >
                        <option value="particles">Частицы с соединениями</option>
                        <option value="bouncing">Отскакивающие шары</option>
                        <option value="spiral">Спираль</option>
                    </select>
                </div>

                {drawingMode !== 'spiral' && (
                    <div className="control-group">
                        <label>Количество частиц: {particleCount}</label>
                        <input
                            type="range"
                            min="10"
                            max="200"
                            value={particleCount}
                            onChange={(e) => setParticleCount(parseInt(e.target.value))}
                        />
                    </div>
                )}

                <div className="control-group">
                    <label>Скорость: {speed}</label>
                    <input
                        type="range"
                        min="0.5"
                        max="5"
                        step="0.1"
                        value={speed}
                        onChange={(e) => setSpeed(parseFloat(e.target.value))}
                    />
                </div>

                <div className="control-group">
                    <label>Цвет:</label>
                    <input
                        type="color"
                        value={color}
                        onChange={(e) => setColor(e.target.value)}
                    />
                </div>
            </div>

            <div className="canvas-wrapper">
                <canvas
                    ref={canvasRef}
                    className="animation-canvas"
                />
            </div>
        </div>
    );
};

export default CanvasAnimation;
