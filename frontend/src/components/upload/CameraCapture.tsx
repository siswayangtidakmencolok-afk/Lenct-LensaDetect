import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Camera, CameraOff, X, Aperture } from 'lucide-react';

interface CameraCaptureProps {
  /** Called with a JPEG File for each captured frame. */
  onCapture: (file: File) => void;
  label?: string;
}

type CamState = 'idle' | 'starting' | 'live' | 'denied' | 'unsupported' | 'error';

const isSupported = () =>
  typeof navigator !== 'undefined' && !!navigator.mediaDevices && typeof navigator.mediaDevices.getUserMedia === 'function';

/**
 * Real device camera capture. No simulated stream: if the browser has no camera
 * API (or the page is not served over HTTPS/localhost), it says so.
 */
export const CameraCapture: React.FC<CameraCaptureProps> = ({ onCapture, label = 'Use camera' }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [state, setState] = useState<CamState>(isSupported() ? 'idle' : 'unsupported');
  const [message, setMessage] = useState('');
  const [count, setCount] = useState(0);

  const stop = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setState((s) => (s === 'live' || s === 'starting' ? 'idle' : s));
  }, []);

  useEffect(() => stop, [stop]);

  const start = async () => {
    setState('starting');
    setMessage('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setState('live');
    } catch (err) {
      const name = err instanceof DOMException ? err.name : '';
      if (name === 'NotAllowedError' || name === 'SecurityError') {
        setState('denied');
        setMessage('Camera permission was denied. Allow camera access in the browser, or upload images instead.');
      } else if (name === 'NotFoundError' || name === 'OverconstrainedError') {
        setState('error');
        setMessage('No camera was found on this device.');
      } else {
        setState('error');
        setMessage(err instanceof Error ? err.message : 'The camera could not be started.');
      }
    }
  };

  const capture = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d')?.drawImage(video, 0, 0);
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const stamp = new Date().toISOString().replace(/[:.]/g, '-');
        onCapture(new File([blob], `camera-${stamp}.jpg`, { type: 'image/jpeg' }));
        setCount((c) => c + 1);
      },
      'image/jpeg',
      0.92
    );
  };

  if (state === 'unsupported') {
    return (
      <div className="cl-notice" role="status">
        <CameraOff size={16} style={{ flexShrink: 0, marginTop: 2 }} />
        <span>
          Camera capture is not available in this browser. It requires a supported browser and a secure context
          (HTTPS or localhost). Upload images instead.
        </span>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {(state === 'live' || state === 'starting') && (
        <div className="cl-viewport" style={{ minHeight: 240 }}>
          <video ref={videoRef} playsInline muted style={{ width: '100%', maxHeight: 420, objectFit: 'contain' }} />
          {state === 'starting' && (
            <span style={{ position: 'absolute', color: '#FFFFFF', fontSize: 13 }}>Starting camera…</span>
          )}
        </div>
      )}
      {/* keep the element mounted so the ref exists before play() */}
      {state !== 'live' && state !== 'starting' && <video ref={videoRef} hidden />}

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        {state === 'live' ? (
          <>
            <button type="button" className="cl-btn cl-btn-primary" onClick={capture}>
              <Aperture size={16} /> Capture frame
            </button>
            <button type="button" className="cl-btn cl-btn-secondary" onClick={stop}>
              <X size={16} /> Close camera
            </button>
            {count > 0 && (
              <span style={{ fontSize: 12.5, color: 'var(--color-muted)' }}>
                {count} frame{count === 1 ? '' : 's'} added to the batch
              </span>
            )}
          </>
        ) : (
          <button type="button" className="cl-btn cl-btn-secondary" onClick={start} disabled={state === 'starting'}>
            <Camera size={16} /> {label}
          </button>
        )}
      </div>

      {message && (
        <div className={`cl-notice ${state === 'denied' ? 'cl-notice-warn' : 'cl-notice-error'}`} role="alert">
          {message}
        </div>
      )}
    </div>
  );
};
