import React, { useRef, useEffect } from 'react';

interface VoiceVisualizerProps {
  analyserNode: AnalyserNode | null;
  isAnimating: boolean;
}

const VoiceVisualizer: React.FC<VoiceVisualizerProps> = ({ analyserNode, isAnimating }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !analyserNode) return;

    const canvasCtx = canvas.getContext('2d');
    if (!canvasCtx) return;

    const bufferLength = analyserNode.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    
    let animationFrameId: number;

    const draw = () => {
      animationFrameId = requestAnimationFrame(draw);

      analyserNode.getByteTimeDomainData(dataArray);

      canvasCtx.clearRect(0, 0, canvas.width, canvas.height);
      
      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;
      const radius = canvas.width / 2 - 10;
      
      let maxAmplitude = 0;
      for (let i = 0; i < bufferLength; i++) {
        const v = dataArray[i] / 128.0;
        const amplitude = Math.abs(v-1);
        if (amplitude > maxAmplitude) {
            maxAmplitude = amplitude;
        }
      }
      
      const glowAmount = maxAmplitude * 20; // How much the glow expands
      const gradient = canvasCtx.createRadialGradient(centerX, centerY, radius-5, centerX, centerY, radius + glowAmount);
      gradient.addColorStop(0, 'rgba(128, 90, 213, 0.6)');
      gradient.addColorStop(0.5, 'rgba(128, 90, 213, 0.2)');
      gradient.addColorStop(1, 'rgba(128, 90, 213, 0)');
      
      canvasCtx.beginPath();
      canvasCtx.arc(centerX, centerY, radius + glowAmount, 0, 2 * Math.PI);
      canvasCtx.fillStyle = gradient;
      canvasCtx.fill();

    };

    if (isAnimating) {
      draw();
    } else {
        canvasCtx.clearRect(0, 0, canvas.width, canvas.height);
    }

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [analyserNode, isAnimating]);

  return <canvas ref={canvasRef} width="120" height="120" className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none" />;
};

export default VoiceVisualizer;
