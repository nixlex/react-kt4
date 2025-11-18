import React, { useRef, useState, useEffect } from 'react';
import './AudioVideoPlayer.css';

const AudioVideoPlayer = () => {
    const audioRef = useRef(null);
    const videoRef = useRef(null);
    const [mediaType, setMediaType] = useState('video');
    const [isPlaying, setIsPlaying] = useState(false);
    const [volume, setVolume] = useState(1);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [playbackRate, setPlaybackRate] = useState(1);

    useEffect(() => {
        let media = null;
        if (mediaType === 'video') {
            media = videoRef.current;
        } else {
            media = audioRef.current;
        }

        if (!media) return;

        const updateTime = () => {
            setCurrentTime(media.currentTime);
        };

        const updateDuration = () => {
            setDuration(media.duration);
        };

        const handleEnded = () => {
            setIsPlaying(false);
        };

        media.addEventListener('timeupdate', updateTime);
        media.addEventListener('loadedmetadata', updateDuration);
        media.addEventListener('ended', handleEnded);

        return () => {
            media.removeEventListener('timeupdate', updateTime);
            media.removeEventListener('loadedmetadata', updateDuration);
            media.removeEventListener('ended', handleEnded);
        };
    }, [mediaType]);

    useEffect(() => {
        let media = null;
        if (mediaType === 'video') {
            media = videoRef.current;
        } else {
            media = audioRef.current;
        }
        if (media) {
            media.volume = volume;
        }
    }, [volume, mediaType]);

    useEffect(() => {
        let media = null;
        if (mediaType === 'video') {
            media = videoRef.current;
        } else {
            media = audioRef.current;
        }
        if (media) {
            media.playbackRate = playbackRate;
        }
    }, [playbackRate, mediaType]);

    const togglePlayPause = () => {
        let media = null;
        if (mediaType === 'video') {
            media = videoRef.current;
        } else {
            media = audioRef.current;
        }

        if (!media) return;

        if (isPlaying) {
            media.pause();
            setIsPlaying(false);
        } else {
            media.play();
            setIsPlaying(true);
        }
    };

    const handleSeek = (e) => {
        let media = null;
        if (mediaType === 'video') {
            media = videoRef.current;
        } else {
            media = audioRef.current;
        }
        if (!media) return;
        const newTime = parseFloat(e.target.value);
        media.currentTime = newTime;
        setCurrentTime(newTime);
    };

    const handleVolumeChange = (e) => {
        const newVolume = parseFloat(e.target.value);
        setVolume(newVolume);
    };

    const formatTime = (seconds) => {
        if (isNaN(seconds)) return '0:00';
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return mins + ':' + (secs < 10 ? '0' : '') + secs;
    };

    const handleFileChange = (e, type) => {
        const file = e.target.files[0];
        if (!file) return;

        const url = URL.createObjectURL(file);
        if (type === 'video') {
            if (videoRef.current) {
                videoRef.current.src = url;
                setMediaType('video');
                setIsPlaying(false);
            }
        } else {
            if (audioRef.current) {
                audioRef.current.src = url;
                setMediaType('audio');
                setIsPlaying(false);
            }
        }
    };

    return (
        <div className="media-player-container">
            <h2>Аудио и Видео Плеер</h2>
            
            <div className="media-type-selector">
                <button 
                    className={mediaType === 'video' ? 'active' : ''}
                    onClick={() => setMediaType('video')}
                >
                    Видео
                </button>
                <button 
                    className={mediaType === 'audio' ? 'active' : ''}
                    onClick={() => setMediaType('audio')}
                >
                    Аудио
                </button>
            </div>

            <div className="file-input-container">
                <label className="file-input-label">
                    Выберите {mediaType === 'video' ? 'видео' : 'аудио'} файл
                    <input
                        type="file"
                        accept={mediaType === 'video' ? 'video/*' : 'audio/*'}
                        onChange={(e) => handleFileChange(e, mediaType)}
                        style={{ display: 'none' }}
                    />
                </label>
            </div>

            <div className="media-wrapper">
                {mediaType === 'video' ? (
                    <video
                        ref={videoRef}
                        className="media-element"
                        controls={false}
                    />
                ) : (
                    <div className="audio-container">
                        <audio
                            ref={audioRef}
                            controls={false}
                        />
                        <div className="audio-visualizer">🎵 Аудио файл загружен</div>
                    </div>
                )}
            </div>

            <div className="media-controls">
                <button 
                    className="play-pause-btn"
                    onClick={togglePlayPause}
                >
                    {isPlaying ? '⏸️' : '▶️'}
                </button>

                <div className="time-controls">
                    <span className="time-display">{formatTime(currentTime)}</span>
                    <input
                        type="range"
                        min="0"
                        max={duration || 0}
                        value={currentTime}
                        onChange={handleSeek}
                        className="seek-slider"
                    />
                    <span className="time-display">{formatTime(duration)}</span>
                </div>

                <div className="volume-controls">
                    <span>🔊</span>
                    <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.01"
                        value={volume}
                        onChange={handleVolumeChange}
                        className="volume-slider"
                    />
                    <span className="volume-value">{Math.round(volume * 100)}%</span>
                </div>

                <div className="playback-rate-controls">
                    <label>Скорость:</label>
                    <select
                        value={playbackRate}
                        onChange={(e) => setPlaybackRate(parseFloat(e.target.value))}
                    >
                        <option value="0.5">0.5x</option>
                        <option value="0.75">0.75x</option>
                        <option value="1">1x</option>
                        <option value="1.25">1.25x</option>
                        <option value="1.5">1.5x</option>
                        <option value="2">2x</option>
                    </select>
                </div>
            </div>
        </div>
    );
};

export default AudioVideoPlayer;
