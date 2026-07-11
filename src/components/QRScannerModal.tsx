// src/components/QRScannerModal.tsx
import React, { useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';
import { X, Camera, CameraOff, Loader2, RefreshCw, Sparkles, CheckCircle2 } from 'lucide-react';

interface QRScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onScan: (text: string) => void;
  title?: string;
  placeholderText?: string;
}

export default function QRScannerModal({
  isOpen,
  onClose,
  onScan,
  title = 'QR Code Camera Scanner',
  placeholderText = 'Center an external QR code in the camera frame to scan and import'
}: QRScannerModalProps) {
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [activeStream, setActiveStream] = useState<MediaStream | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [isScanning, setIsScanning] = useState(true);
  const [scannedResult, setScannedResult] = useState<string | null>(null);
  const [cameraDevices, setCameraDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('');

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameId = useRef<number | null>(null);

  // Load available camera devices
  useEffect(() => {
    if (!isOpen) return;
    
    navigator.mediaDevices.enumerateDevices()
      .then(devices => {
        const videoInputs = devices.filter(d => d.kind === 'videoinput');
        setCameraDevices(videoInputs);
        if (videoInputs.length > 0) {
          // Default to back/environment camera if possible
          const backCam = videoInputs.find(d => d.label.toLowerCase().includes('back') || d.label.toLowerCase().includes('environment'));
          setSelectedDeviceId(backCam ? backCam.deviceId : videoInputs[0].deviceId);
        }
      })
      .catch(err => {
        console.error('Error listing camera devices:', err);
      });
  }, [isOpen]);

  // Handle active stream setup & teardown
  useEffect(() => {
    if (!isOpen) {
      stopCamera();
      return;
    }

    startCamera();

    return () => {
      stopCamera();
    };
  }, [isOpen, selectedDeviceId]);

  const startCamera = async () => {
    stopCamera();
    setErrorMsg('');
    setHasPermission(null);
    setScannedResult(null);
    setIsScanning(true);

    try {
      const constraints: MediaStreamConstraints = {
        video: selectedDeviceId 
          ? { deviceId: { exact: selectedDeviceId } } 
          : { facingMode: 'environment' }
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      setHasPermission(true);
      setActiveStream(stream);

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.setAttribute('playsinline', 'true'); // Required for iOS
        videoRef.current.play().catch(e => console.error('Play error:', e));
      }
    } catch (err: any) {
      console.error('Camera access error:', err);
      setHasPermission(false);
      setErrorMsg(err.message || 'Unable to access system camera. Please check permissions.');
    }
  };

  const stopCamera = () => {
    if (animationFrameId.current) {
      cancelAnimationFrame(animationFrameId.current);
      animationFrameId.current = null;
    }
    if (activeStream) {
      activeStream.getTracks().forEach(track => track.stop());
      setActiveStream(null);
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  // Continuous frame analysis
  useEffect(() => {
    if (!hasPermission || !activeStream || !isScanning) return;

    const tick = () => {
      if (!videoRef.current || !canvasRef.current || !isScanning) {
        animationFrameId.current = requestAnimationFrame(tick);
        return;
      }

      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d', { willReadFrequently: true });

      if (video.readyState === video.HAVE_ENOUGH_DATA && context) {
        // Match canvas dimensions to video aspect ratio
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;

        // Draw video frame to background canvas
        context.drawImage(video, 0, 0, canvas.width, canvas.height);

        // Extract pixel data
        const imageData = context.getImageData(0, 0, canvas.width, canvas.height);

        // Perform jsQR search
        const code = jsQR(imageData.data, imageData.width, imageData.height, {
          inversionAttempts: 'dontInvert',
        });

        if (code && code.data.trim()) {
          // Success! Capture result
          setIsScanning(false);
          setScannedResult(code.data);
          
          // Audio feedback beep (optional, standard synth)
          try {
            const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.type = 'sine';
            osc.frequency.setValueAtTime(880, audioCtx.currentTime); // High pitched beep
            gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
            osc.start();
            osc.stop(audioCtx.currentTime + 0.15);
          } catch (soundErr) {
            // Audio context disabled or not allowed
          }

          // Trigger callback after visual success state
          setTimeout(() => {
            onScan(code.data);
            onClose();
          }, 1200);
          return;
        }
      }

      animationFrameId.current = requestAnimationFrame(tick);
    };

    animationFrameId.current = requestAnimationFrame(tick);

    return () => {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
    };
  }, [hasPermission, activeStream, isScanning, onScan, onClose]);

  const toggleCameraSource = () => {
    if (cameraDevices.length <= 1) return;
    const currentIndex = cameraDevices.findIndex(d => d.deviceId === selectedDeviceId);
    const nextIndex = (currentIndex + 1) % cameraDevices.length;
    setSelectedDeviceId(cameraDevices[nextIndex].deviceId);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fade-in" id="qr-scanner-modal">
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl w-full max-w-md p-6 relative overflow-hidden" id="qr-scanner-card">
        
        {/* Banner border highlight */}
        <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600" />

        {/* Modal Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 mb-4 text-left">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center border border-emerald-500/20">
              <Camera className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider">{title}</h3>
              <p className="text-[9px] text-slate-400 font-medium">Real-time device feed parser</p>
            </div>
          </div>
          
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all cursor-pointer"
            id="btn-close-qr-scanner"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Camera Stage viewport */}
        <div className="relative aspect-square w-full rounded-2xl bg-slate-950 overflow-hidden border border-slate-250 dark:border-slate-850 flex items-center justify-center">
          
          {/* Canvas for pixel grab (hidden visually but active) */}
          <canvas ref={canvasRef} className="hidden" />

          {hasPermission === null && (
            <div className="flex flex-col items-center justify-center space-y-3 text-slate-400">
              <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
              <p className="text-[10px] font-bold uppercase tracking-wider">Awaiting camera access...</p>
            </div>
          )}

          {hasPermission === false && (
            <div className="flex flex-col items-center justify-center space-y-3 p-6 text-center text-slate-400">
              <CameraOff className="w-10 h-10 text-red-500" />
              <p className="text-xs font-bold text-slate-300">Camera Access Denied</p>
              <p className="text-[10px] text-slate-500 leading-relaxed max-w-xs">
                {errorMsg || 'Please grant camera access permission in your browser settings to utilize this QR scanner.'}
              </p>
              <button
                onClick={startCamera}
                className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-[10px] font-bold uppercase tracking-wider shadow-md transition-all cursor-pointer"
              >
                Retry Activation
              </button>
            </div>
          )}

          {hasPermission === true && (
            <>
              {/* Native Live Video Feed */}
              <video
                ref={videoRef}
                className={`w-full h-full object-cover ${!isScanning ? 'opacity-30' : ''}`}
                muted
                playsInline
              />

              {/* Holographic HUD Scan Overlay */}
              {isScanning ? (
                <div className="absolute inset-0 border-2 border-emerald-500/20 pointer-events-none flex items-center justify-center">
                  
                  {/* Neon laser sweeper lines */}
                  <div className="absolute inset-x-0 h-0.5 bg-emerald-500/70 shadow-[0_0_8px_#10b981] animate-bounce w-full top-1/4" />
                  
                  {/* Targets Corners */}
                  <div className="absolute top-8 left-8 w-8 h-8 border-t-4 border-l-4 border-emerald-500 rounded-tl-md" />
                  <div className="absolute top-8 right-8 w-8 h-8 border-t-4 border-r-4 border-emerald-500 rounded-tr-md" />
                  <div className="absolute bottom-8 left-8 w-8 h-8 border-b-4 border-l-4 border-emerald-500 rounded-bl-md" />
                  <div className="absolute bottom-8 right-8 w-8 h-8 border-b-4 border-r-4 border-emerald-500 rounded-br-md" />

                  {/* Active Scanning Indicator pulsing */}
                  <div className="absolute bottom-4 px-3 py-1 bg-slate-900/90 border border-emerald-500/30 rounded-full flex items-center gap-1.5 animate-pulse">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                    <span className="text-[9px] font-bold text-emerald-400 uppercase tracking-widest">Scanning Active</span>
                  </div>
                </div>
              ) : (
                /* Successful Scan Visual confirmation card */
                <div className="absolute inset-0 bg-slate-900/40 flex flex-col items-center justify-center space-y-2.5 animate-fade-in p-6 text-center">
                  <div className="w-14 h-14 bg-emerald-500 text-white rounded-full flex items-center justify-center border-4 border-white/20 shadow-xl animate-scale-up">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <div>
                    <h4 className="text-xs font-black text-emerald-400 uppercase tracking-wider">QR Code Verified</h4>
                    <p className="text-[10px] text-slate-300 font-semibold mt-1">Importing structured metadata...</p>
                  </div>
                  {scannedResult && (
                    <p className="text-[9px] font-mono text-slate-400 truncate max-w-xs bg-slate-950/80 px-2 py-1 rounded-lg border border-slate-800">
                      {scannedResult}
                    </p>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer controls & Helper instructions */}
        <div className="mt-4 space-y-3">
          <p className="text-[10px] text-slate-400 text-center leading-relaxed font-medium">
            {placeholderText}
          </p>

          {hasPermission && cameraDevices.length > 1 && (
            <button
              onClick={toggleCameraSource}
              className="w-full py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 text-[10px] font-bold uppercase tracking-wider rounded-xl cursor-pointer flex items-center justify-center gap-1.5 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Switch Camera ({cameraDevices.length} available)</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
