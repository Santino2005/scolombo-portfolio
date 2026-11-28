import { useEffect, useRef, useState } from "react";
import { IconCamera, IconZap, IconRefresh, IconCheck } from "./Icons";

export default function CameraCapture({ onCapture }) {
    const videoRef = useRef(null);
    const streamRef = useRef(null);
    const previewRef = useRef(null);
    const [started, setStarted] = useState(false);
    const [preview, setPreview] = useState(null);
    const [error, setError] = useState("");

    async function startCamera() {
        setError("");
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: "user" },
                audio: false,
            });

            streamRef.current = stream;
            setStarted(true);
        } catch (err) {
            console.error("Camera access error:", err);
            setError("No se pudo acceder a la cámara. Verifique los permisos del navegador.");
        }
    }

    function stopCamera() {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach((track) => track.stop());
            streamRef.current = null;
        }
        setStarted(false);
    }

    function capturePhoto() {
        if (!videoRef.current) return;
        const video = videoRef.current;
        const canvas = document.createElement("canvas");
        canvas.width = video.videoWidth || 640;
        canvas.height = video.videoHeight || 480;

        const ctx = canvas.getContext("2d");
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

        canvas.toBlob(
            (blob) => {
                if (!blob) return;
                const file = new File([blob], `visitor-${Date.now()}.jpg`, { type: "image/jpeg" });
                const previewUrl = URL.createObjectURL(file);
                previewRef.current = previewUrl;
                setPreview(previewUrl);
                onCapture(file);
                stopCamera();
            },
            "image/jpeg",
            0.88,
        );
    }

    async function repeatPhoto() {
        if (preview) {
            URL.revokeObjectURL(preview);
        }
        previewRef.current = null;
        setPreview(null);
        onCapture(null);
        await startCamera();
    }

    // Attach the stream once the <video> is mounted: after "Tomar Otra Foto" the
    // element only appears on the render that follows startCamera().
    useEffect(() => {
        if (started && videoRef.current && streamRef.current) {
            videoRef.current.srcObject = streamRef.current;
        }
    }, [started]);

    useEffect(() => {
        return () => {
            streamRef.current?.getTracks().forEach((track) => track.stop());
            if (previewRef.current) {
                URL.revokeObjectURL(previewRef.current);
            }
        };
    }, []);

    return (
        <div className="camera-widget">
            <div className="camera-viewport-container">
                {preview ? (
                    <div className="camera-preview-wrapper">
                        <img
                            src={preview}
                            alt="Foto capturada del visitante"
                            className="camera-preview-img"
                        />
                        <span className="camera-badge-success">
                            <IconCheck size={12} className="inline-icon" />
                            <span>Foto capturada</span>
                        </span>
                    </div>
                ) : (
                    <div className="camera-live-wrapper">
                        <video
                            ref={videoRef}
                            autoPlay
                            playsInline
                            muted
                            className={`camera-video ${started ? "active" : "inactive"}`}
                        />
                        {!started && !error && (
                            <div className="camera-placeholder">
                                <span className="camera-placeholder-icon">
                                    <IconCamera size={26} />
                                </span>
                                <span className="camera-placeholder-text">Cámara lista para captura</span>
                            </div>
                        )}
                        {started && <div className="camera-crosshair"></div>}
                    </div>
                )}
            </div>

            {error && <p className="camera-error-msg">{error}</p>}

            <div className="camera-controls">
                {!started && !preview && (
                    <button type="button" className="btn-camera primary" onClick={startCamera}>
                        <IconCamera size={16} className="inline-icon" />
                        <span>Iniciar Cámara</span>
                    </button>
                )}

                {started && !preview && (
                    <button type="button" className="btn-camera btn-capture" onClick={capturePhoto}>
                        <IconZap size={16} className="inline-icon" />
                        <span>Capturar Fotografía</span>
                    </button>
                )}

                {preview && (
                    <button type="button" className="btn-camera secondary" onClick={repeatPhoto}>
                        <IconRefresh size={14} className="inline-icon" />
                        <span>Tomar Otra Foto</span>
                    </button>
                )}
            </div>
        </div>
    );
}
