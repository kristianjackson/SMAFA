import React, { useRef, useState } from 'react';

interface Props {
    onCapture: (imageBase64: string) => void;
}

export default function CameraCapture({ onCapture }: Props) {
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [streamActive, setStreamActive] = useState(false);

    const startCamera = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: true });
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
                setStreamActive(true);
            }
        } catch (err) {
            console.error("Error accessing camera:", err);
            alert("Could not access camera. Please check permissions.");
        }
    };

    const capturePhoto = () => {
        if (videoRef.current && canvasRef.current) {
            const context = canvasRef.current.getContext('2d');
            if (context) {
                canvasRef.current.width = videoRef.current.videoWidth;
                canvasRef.current.height = videoRef.current.videoHeight;
                context.drawImage(videoRef.current, 0, 0);
                const dataUrl = canvasRef.current.toDataURL('image/jpeg');
                onCapture(dataUrl);
                stopCamera();
            }
        }
    };

    const stopCamera = () => {
        if (videoRef.current && videoRef.current.srcObject) {
            const stream = videoRef.current.srcObject as MediaStream;
            stream.getTracks().forEach(track => track.stop());
            setStreamActive(false);
        }
    };

    return (
        <div className="camera-container">
            {!streamActive ? (
                <button type="button" className="btn btn-secondary" onClick={startCamera}>
                    📸 Use Camera
                </button>
            ) : (
                <div className="video-preview">
                    <video ref={videoRef} autoPlay playsInline style={{ width: '100%', borderRadius: '16px' }} />
                    <div style={{ marginTop: '1rem', display: 'flex', gap: '1rem' }}>
                        <button type="button" className="btn" onClick={capturePhoto}>Capture</button>
                        <button type="button" className="btn btn-secondary" onClick={stopCamera}>Cancel</button>
                    </div>
                    <canvas ref={canvasRef} style={{ display: 'none' }} />
                </div>
            )}
        </div>
    );
}
