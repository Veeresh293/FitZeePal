import React, { useRef, useEffect, useCallback, useState } from 'react';
import { CameraIcon, PhotoIcon, BarcodeIcon, XIcon } from './icons';

interface CameraFeedProps {
  onCapture: (imageDataUrl: string) => void;
  onBarcodeScanned: (barcode: string) => void;
}

const CameraFeed: React.FC<CameraFeedProps> = ({ onCapture, onBarcodeScanned }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const detectorRef = useRef<any>(null); // Use 'any' to avoid TS errors for experimental API

  const setupCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error('Error accessing camera:', err);
      setError('Could not access the camera. Please grant permission and try again.');
    }
  }, []);

  useEffect(() => {
    setupCamera();

    // @ts-ignore
    if ('BarcodeDetector' in window && !detectorRef.current) {
        // @ts-ignore
        detectorRef.current = new window.BarcodeDetector({ formats: ['ean_13', 'upc_a', 'ean_8', 'qr_code'] });
    }

    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [setupCamera]);

  const handleCaptureClick = () => {
    if (isScanning) {
        setIsScanning(false);
        return;
    }
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');

      if (context) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
        const imageDataUrl = canvas.toDataURL('image/jpeg', 0.9);
        onCapture(imageDataUrl);
      }
    }
  };

  const scanBarcode = useCallback(async () => {
    if (detectorRef.current && videoRef.current && videoRef.current.readyState === 4 && isScanning) {
        try {
            const barcodes = await detectorRef.current.detect(videoRef.current);
            if (barcodes.length > 0) {
                onBarcodeScanned(barcodes[0].rawValue);
                setIsScanning(false);
            }
        } catch (e) {
            console.error("Barcode detection failed:", e);
        }
    }
  }, [isScanning, onBarcodeScanned]);

  useEffect(() => {
    let intervalId: number | undefined;
    if (isScanning) {
        intervalId = window.setInterval(scanBarcode, 500);
    }
    return () => {
        if (intervalId) clearInterval(intervalId);
    };
  }, [isScanning, scanBarcode]);


  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleBarcodeClick = () => {
    if (!detectorRef.current) {
        setError("Barcode scanner is not supported on this browser.");
        return;
    }
    setIsScanning(prev => !prev);
  }

  const handleFileSelected = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const imageDataUrl = e.target?.result as string;
        if (imageDataUrl) {
          onCapture(imageDataUrl);
        } else {
          setError("Could not read the selected image file.");
        }
      };
      reader.onerror = () => {
        setError("Failed to read the selected file.");
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="relative w-full aspect-w-1 aspect-h-1 md:aspect-w-4 md:aspect-h-3 bg-gray-900 flex items-center justify-center">
      {error ? (
        <div className="text-center text-white p-4">
          <p>{error}</p>
        </div>
      ) : (
        <>
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover"
          />
          {isScanning && (
            <div className="absolute inset-0 flex items-center justify-center p-8 pointer-events-none">
              <div className="w-full h-1/2 border-4 border-dashed border-green-400 rounded-lg bg-black bg-opacity-25" />
            </div>
          )}
          <div className="absolute inset-0 bg-black bg-opacity-20 flex flex-col justify-between p-4">
            <div className="text-center text-white bg-black bg-opacity-50 px-3 py-1 rounded-full self-center">
              <p className="font-semibold">{isScanning ? 'Scanning for barcode...' : 'Point camera at your food'}</p>
            </div>
            <div className="relative flex justify-center items-center w-full">
              <button
                onClick={handleBarcodeClick}
                className={`absolute left-4 p-3 rounded-full text-white transition-colors ${isScanning ? 'bg-green-500' : 'bg-gray-700 bg-opacity-60 hover:bg-opacity-80'}`}
                aria-label="Scan barcode"
              >
                <BarcodeIcon className="w-7 h-7" />
              </button>
              <button
                onClick={handleCaptureClick}
                className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-lg transition-transform transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-white"
                aria-label={isScanning ? "Cancel scanning" : "Capture image"}
              >
                <div className="w-18 h-18 bg-white rounded-full p-1">
                    {isScanning ? <XIcon className="w-10 h-10 text-red-500"/> : <CameraIcon className="w-10 h-10 text-green-500" />}
                </div>
              </button>
              <button
                onClick={handleUploadClick}
                className="absolute right-4 p-3 bg-gray-700 bg-opacity-60 rounded-full text-white hover:bg-opacity-80 transition-colors"
                aria-label="Upload an image from gallery"
              >
                <PhotoIcon className="w-7 h-7" />
              </button>
            </div>
          </div>
          <canvas ref={canvasRef} className="hidden" />
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileSelected} 
            className="hidden" 
            accept="image/*" 
          />
        </>
      )}
    </div>
  );
};

export default CameraFeed;