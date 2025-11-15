
import React, { useEffect, useState } from 'react';

interface CameraViewProps {
  className?: string;
}

const CameraView = React.forwardRef<HTMLVideoElement, CameraViewProps>(({ className }, ref) => {
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let stream: MediaStream | null = null;
    const videoElement = (ref as React.RefObject<HTMLVideoElement>)?.current;

    const startCamera = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user' },
        });
        if (videoElement) {
          videoElement.srcObject = stream;
        }
      } catch (err) {
        console.error("Camera access error:", err);
        if (err instanceof Error) {
            setError(`Failed to start camera: ${err.message}`);
        } else {
            setError("An unknown camera error occurred.");
        }
      }
    };

    startCamera();

    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [ref]);

  return (
    <div className={`relative w-full h-full bg-gray-900 ${className}`}>
      {error ? (
        <div className="absolute inset-0 flex items-center justify-center text-center text-red-400 bg-gray-900 p-4 text-sm">
          <p>{error}</p>
        </div>
      ) : (
        <video
          ref={ref}
          autoPlay
          playsInline
          muted
          className="w-full h-full object-cover"
          style={{ transform: 'scaleX(-1)' }} // Mirror the video feed
        />
      )}
    </div>
  );
});

export default CameraView;