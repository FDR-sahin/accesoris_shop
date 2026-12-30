import React, { useEffect, useRef, useState, useCallback } from 'react';
import { 
  Camera, 
  X, 
  CheckCircle2, 
  AlertCircle, 
  ShoppingBag, 
  ArrowRight, 
  RefreshCw, 
  Plus,
  Minus,
  Lock,
  ExternalLink,
  Flashlight,
  Image as ImageIcon
} from 'lucide-react';
import { Product, CartItem } from '../../../types';
import { decodeBarcodeFromFile, matchProductBarcode } from '../../../utils/barcodeDecoder';
import {
  MultiFormatReader,
  BarcodeFormat,
  DecodeHintType,
  HTMLCanvasElementLuminanceSource,
  BinaryBitmap,
  HybridBinarizer,
} from '@zxing/library';

interface CameraBarcodeScannerProps {
  isOpen: boolean;
  onClose: () => void;
  products?: Product[];
  onProductScanned?: (product: Product) => void;
  formatMoney?: (amount: number) => string;
  cartCount?: number;
  cartTotal?: number;
  cart?: CartItem[];
  onUpdateQuantity?: (productId: string, delta: number) => void;
  onViewCart?: () => void;
  mode?: 'pos' | 'capture';
  onBarcodeCaptured?: (barcode: string) => void;
  onQuickAddProduct?: (barcode: string) => void;
}

export const CameraBarcodeScanner: React.FC<CameraBarcodeScannerProps> = ({
  isOpen,
  onClose,
  products = [],
  onProductScanned,
  formatMoney = (v) => `৳${v}`,
  cartCount = 0,
  cartTotal = 0,
  cart = [],
  onUpdateQuantity,
  onViewCart,
  mode = 'pos',
  onBarcodeCaptured,
  onQuickAddProduct,
}) => {
  const [isStarting, setIsStarting] = useState(false);
  const [isLiveActive, setIsLiveActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isHttpBlocked, setIsHttpBlocked] = useState(false);
  const [isPhotoScanning, setIsPhotoScanning] = useState(false);

  // Last Scanned Item state
  const [lastScannedProduct, setLastScannedProduct] = useState<Product | null>(null);
  const [lastScannedCode, setLastScannedCode] = useState<string | null>(null);
  const [unrecognizedCode, setUnrecognizedCode] = useState<string | null>(null);
  const [manualCode, setManualCode] = useState('');

  // Flash / Torch
  const [torchOn, setTorchOn] = useState(false);
  const [hasTorch, setHasTorch] = useState(false);

  // Refs for DOM & media
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const scanTimerRef = useRef<number | null>(null);
  const barcodeDetectorRef = useRef<any>(null);
  const zxingReaderRef = useRef<MultiFormatReader | null>(null);
  const offscreenCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Keep latest callbacks/props in refs so camera NEVER restarts on parent re-renders
  const productsRef = useRef(products);
  const onProductScannedRef = useRef(onProductScanned);
  const onBarcodeCapturedRef = useRef(onBarcodeCaptured);
  const onCloseRef = useRef(onClose);
  const modeRef = useRef(mode);

  productsRef.current = products;
  onProductScannedRef.current = onProductScanned;
  onBarcodeCapturedRef.current = onBarcodeCaptured;
  onCloseRef.current = onClose;
  modeRef.current = mode;

  // Anti-runaway scan control refs
  const lockedBarcodeRef = useRef<string | null>(null);
  const noBarcodeTicksRef = useRef<number>(0);
  const isCooldownRef = useRef<boolean>(false);

  const playBeep = useCallback(() => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1450, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.25, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.1);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.1);
    } catch {}

    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      try {
        navigator.vibrate(80);
      } catch {}
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (scanTimerRef.current !== null) {
      window.clearTimeout(scanTimerRef.current);
      scanTimerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => {
        try { track.stop(); } catch {}
      });
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsLiveActive(false);
    setIsStarting(false);
    setTorchOn(false);
    setHasTorch(false);
    lockedBarcodeRef.current = null;
  }, []);

  const handleBarcodeDecoded = useCallback((rawCode: string) => {
    const clean = (rawCode || '').trim();
    if (!clean) return;

    if (lockedBarcodeRef.current === clean || isCooldownRef.current) {
      noBarcodeTicksRef.current = 0;
      return;
    }

    lockedBarcodeRef.current = clean;
    isCooldownRef.current = true;
    noBarcodeTicksRef.current = 0;

    setTimeout(() => {
      isCooldownRef.current = false;
    }, 1200);

    playBeep();

    if (modeRef.current === 'capture' && onBarcodeCapturedRef.current) {
      const cb = onBarcodeCapturedRef.current;
      stopCamera();
      onCloseRef.current();
      cb(clean);
      return;
    }

    const matched = matchProductBarcode(productsRef.current, clean);
    if (matched) {
      setUnrecognizedCode(null);
      setLastScannedProduct(matched);
      setLastScannedCode(clean);
      onProductScannedRef.current?.(matched);
    } else {
      setUnrecognizedCode(clean);
      setLastScannedProduct(null);
      setLastScannedCode(clean);
    }
  }, [playBeep, stopCamera]);

  const startCamera = useCallback(async () => {
    stopCamera();
    setCameraError(null);
    setIsHttpBlocked(false);
    setIsStarting(true);

    const isSecure =
      window.isSecureContext ||
      window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1';

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setIsStarting(false);
      if (!isSecure && window.location.protocol === 'http:') {
        setIsHttpBlocked(true);
        setCameraError('Wi-Fi HTTP লিঙ্কে ব্রাউজার লাইভ ক্যামেরা ব্লক করে। নিচে HTTPS লিঙ্ক অথবা ছবি তুলে স্ক্যান করুন।');
      } else {
        setCameraError('এই ব্রাউজারে লাইভ ক্যামেরা API সাপোর্ট করছে না। নিচের "ছবি তুলে স্ক্যান" ব্যবহার করুন।');
      }
      return;
    }

    // Progressive constraint fallbacks for maximum Android/iOS compatibility
    const attempts: MediaStreamConstraints[] = [
      { video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false },
      { video: { facingMode: 'environment' }, audio: false },
      { video: true, audio: false },
    ];

    let stream: MediaStream | null = null;
    let lastErr: any = null;

    for (const constraints of attempts) {
      try {
        stream = await navigator.mediaDevices.getUserMedia(constraints);
        if (stream) break;
      } catch (err: any) {
        lastErr = err;
        if (err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError') {
          break;
        }
      }
    }

    if (!stream) {
      setIsStarting(false);
      setIsLiveActive(false);
      if (lastErr?.name === 'NotAllowedError' || lastErr?.name === 'PermissionDeniedError') {
        setCameraError('ক্যামেরার পারমিশন দেওয়া হয়নি। ব্রাউজারের উপরের তালা/সেটিং আইকনে চাপ দিয়ে Camera Allow করুন, অথবা নিচের "ছবি তুলে স্ক্যান" ব্যবহার করুন।');
      } else if (!isSecure && window.location.protocol === 'http:') {
        setIsHttpBlocked(true);
        setCameraError('ব্রাউজার সিকিউরিটি পলিসির কারণে Wi-Fi তে লাইভ ক্যামেরা চালাতে HTTPS প্রয়োজন।');
      } else {
        setCameraError(`ক্যামেরা চালু করা যায়নি (${lastErr?.name || 'Error'})। নিচের "ছবি তুলে স্ক্যান" বাটন দিয়ে সহজেই স্ক্যান করতে পারবেন।`);
      }
      return;
    }

    streamRef.current = stream;

    try {
      const track = stream.getVideoTracks()[0];
      const capabilities = track?.getCapabilities ? (track.getCapabilities() as any) : null;
      if (capabilities && 'torch' in capabilities) {
        setHasTorch(true);
      }
    } catch {}

    const videoEl = videoRef.current;
    if (!videoEl) {
      setIsStarting(false);
      return;
    }

    videoEl.srcObject = stream;
    videoEl.setAttribute('playsinline', 'true');
    videoEl.muted = true;

    try {
      await videoEl.play();
    } catch (playErr) {
      console.warn('Video play retry:', playErr);
    }

    setIsStarting(false);
    setIsLiveActive(true);

    // Prepare BarcodeDetector (Android Chrome hardware) + ZXing canvas fallback (iOS/All browsers)
    if ('BarcodeDetector' in window) {
      try {
        barcodeDetectorRef.current = new (window as any).BarcodeDetector({
          formats: ['code_128', 'ean_13', 'ean_8', 'code_39', 'upc_a', 'upc_e', 'qr_code', 'itf'],
        });
      } catch {
        barcodeDetectorRef.current = null;
      }
    }

    if (!zxingReaderRef.current) {
      const hints = new Map<DecodeHintType, any>();
      hints.set(DecodeHintType.POSSIBLE_FORMATS, [
        BarcodeFormat.CODE_128,
        BarcodeFormat.EAN_13,
        BarcodeFormat.EAN_8,
        BarcodeFormat.CODE_39,
        BarcodeFormat.UPC_A,
        BarcodeFormat.UPC_E,
        BarcodeFormat.QR_CODE,
        BarcodeFormat.ITF,
      ]);
      hints.set(DecodeHintType.TRY_HARDER, true);
      const reader = new MultiFormatReader();
      reader.setHints(hints);
      zxingReaderRef.current = reader;
    }

    if (!offscreenCanvasRef.current) {
      offscreenCanvasRef.current = document.createElement('canvas');
    }

    const scanTick = async () => {
      if (!streamRef.current || !videoRef.current) return;

      const v = videoRef.current;
      let detectedCode: string | null = null;

      if (v.readyState >= 2 && v.videoWidth > 0 && v.videoHeight > 0) {
        // 1. Try native BarcodeDetector first
        if (barcodeDetectorRef.current) {
          try {
            const barcodes = await barcodeDetectorRef.current.detect(v);
            if (barcodes && barcodes.length > 0 && barcodes[0].rawValue) {
              detectedCode = barcodes[0].rawValue.trim();
            }
          } catch {}
        }

        // 2. Fallback to ZXing canvas decode (works on iPhone Safari, Firefox, etc.)
        if (!detectedCode && zxingReaderRef.current && offscreenCanvasRef.current) {
          try {
            const canvas = offscreenCanvasRef.current;
            const scale = Math.min(1, 720 / Math.max(v.videoWidth, v.videoHeight));
            const w = Math.max(160, Math.round(v.videoWidth * scale));
            const h = Math.max(120, Math.round(v.videoHeight * scale));
            if (canvas.width !== w || canvas.height !== h) {
              canvas.width = w;
              canvas.height = h;
            }
            const ctx = canvas.getContext('2d', { willReadFrequently: true });
            if (ctx) {
              ctx.drawImage(v, 0, 0, w, h);
              const source = new HTMLCanvasElementLuminanceSource(canvas);
              const bitmap = new BinaryBitmap(new HybridBinarizer(source));
              const res = zxingReaderRef.current.decode(bitmap);
              if (res && res.getText()) {
                detectedCode = res.getText().trim();
              }
            }
          } catch {
            // Normal NotFoundException when frame has no barcode
          }
        }
      }

      if (detectedCode) {
        noBarcodeTicksRef.current = 0;
        if (lockedBarcodeRef.current && lockedBarcodeRef.current !== detectedCode) {
          lockedBarcodeRef.current = null;
        }
        handleBarcodeDecoded(detectedCode);
      } else {
        noBarcodeTicksRef.current += 1;
        if (noBarcodeTicksRef.current > 8) {
          lockedBarcodeRef.current = null;
        }
      }

      if (streamRef.current) {
        scanTimerRef.current = window.setTimeout(scanTick, 160);
      }
    };

    scanTimerRef.current = window.setTimeout(scanTick, 200);
  }, [handleBarcodeDecoded, stopCamera]);

  const handlePhotoCapture = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsPhotoScanning(true);
    setCameraError(null);
    try {
      const result = await decodeBarcodeFromFile(file);
      if (result.success && result.code) {
        lockedBarcodeRef.current = null;
        handleBarcodeDecoded(result.code);
      } else {
        setUnrecognizedCode(null);
        setCameraError(
          result.error || 'ছবিতে কোনো স্পষ্ট বারকোড পাওয়া যায়নি। ভালো আলোতে কাছে থেকে ছবি তুলুন।'
        );
      }
    } catch {
      setCameraError('ছবি স্ক্যান করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।');
    } finally {
      setIsPhotoScanning(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const toggleTorch = async () => {
    if (!streamRef.current) return;
    const track = streamRef.current.getVideoTracks()[0];
    if (track) {
      try {
        const next = !torchOn;
        await track.applyConstraints({
          advanced: [{ torch: next } as any],
        });
        setTorchOn(next);
      } catch {}
    }
  };

  // Start camera ONLY when isOpen toggles true->false (never restarts on parent render!)
  useEffect(() => {
    if (!isOpen) {
      stopCamera();
      return;
    }

    setLastScannedProduct(null);
    setLastScannedCode(null);
    setUnrecognizedCode(null);
    lockedBarcodeRef.current = null;

    const t = window.setTimeout(() => {
      startCamera();
    }, 60);

    return () => {
      window.clearTimeout(t);
      stopCamera();
    };
  }, [isOpen, startCamera, stopCamera]);

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualCode.trim()) {
      lockedBarcodeRef.current = null;
      handleBarcodeDecoded(manualCode.trim());
      setManualCode('');
    }
  };

  const lastScannedCartItem = lastScannedProduct
    ? cart.find(item => item.product.id === lastScannedProduct.id)
    : null;
  const currentScannedQty = lastScannedCartItem?.quantity || 1;
  const httpsUrl = `https://${window.location.hostname}:5443/`;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-2 sm:p-4 bg-slate-950/90 backdrop-blur-md">
      <div className="relative w-full max-w-lg bg-slate-900 rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[95dvh] border border-slate-800">
        
        {/* Hidden Native Phone Camera Photo Input (Reliable Fallback) */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handlePhotoCapture}
          className="hidden"
        />

        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-5 py-3 bg-slate-900 border-b border-slate-800 text-white shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping shrink-0" />
            <div className="min-w-0">
              <h3 className="font-black text-sm text-white flex items-center gap-1.5 truncate">
                <span className="truncate">{mode === 'capture' ? 'পণ্যের বারকোড স্ক্যান করুন' : 'সুপারশপ বারকোড স্ক্যানার'}</span>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-400 font-mono px-1.5 py-0.5 rounded border border-emerald-500/30 shrink-0">LIVE</span>
              </h3>
              <p className="text-[10px] text-slate-400 truncate">
                {mode === 'capture'
                  ? 'সাবান, ফেসওয়াশ বা প্যাকেটের গায়ে থাকা বারকোডে ক্যামেরা ধরুন'
                  : 'বারকোড সামনে ধরলেই স্ক্যান হবে'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {hasTorch && (
              <button
                type="button"
                onClick={toggleTorch}
                className={`p-2 rounded-xl transition-colors cursor-pointer ${
                  torchOn ? 'bg-amber-400 text-slate-950 shadow-md' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
                title="টর্চ লাইট"
              >
                <Flashlight className="h-4 w-4" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Live Camera Viewport */}
        <div className="relative w-full h-52 sm:h-60 bg-black overflow-hidden flex items-center justify-center border-b border-slate-800 shrink-0">
          <video
            ref={videoRef}
            className="w-full h-full object-cover"
            autoPlay
            playsInline
            muted
          />

          {/* Starting / Loading State */}
          {isStarting && !isLiveActive && !cameraError && (
            <div className="absolute inset-0 bg-slate-950/90 flex flex-col items-center justify-center p-4 text-center z-10">
              <RefreshCw className="h-7 w-7 text-blue-400 animate-spin mb-2" />
              <p className="text-xs font-bold text-white">ফোনের ক্যামেরা চালু হচ্ছে...</p>
              <p className="text-[10px] text-slate-400 mt-1">অনুমতি চাইলে "Allow" চাপুন</p>
            </div>
          )}

          {/* Aiming Reticle & Animated Laser Line */}
          {isLiveActive && (
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center p-4">
              <div className="w-4/5 h-3/5 border-2 border-emerald-400/60 rounded-2xl relative shadow-2xl">
                <span className="absolute -top-1 -left-1 w-5 h-5 border-t-4 border-l-4 border-emerald-400 rounded-tl-xl" />
                <span className="absolute -top-1 -right-1 w-5 h-5 border-t-4 border-r-4 border-emerald-400 rounded-tr-xl" />
                <span className="absolute -bottom-1 -left-1 w-5 h-5 border-b-4 border-l-4 border-emerald-400 rounded-bl-xl" />
                <span className="absolute -bottom-1 -right-1 w-5 h-5 border-b-4 border-r-4 border-emerald-400 rounded-br-xl" />
                <div className="absolute inset-x-2 h-0.5 bg-gradient-to-r from-transparent via-red-500 to-transparent animate-bounce" />
                <div className="absolute top-1.5 left-1/2 -translate-x-1/2 bg-black/70 text-[10px] text-emerald-300 font-bold px-2.5 py-0.5 rounded-full border border-emerald-500/30 whitespace-nowrap">
                  বারকোড এখানে ধরুন
                </div>
              </div>
            </div>
          )}

          {/* Unrecognized Code Alert */}
          {unrecognizedCode && (
            <div className="absolute top-2 inset-x-3 bg-rose-600 text-white p-2.5 rounded-xl shadow-xl flex flex-col gap-2 z-30 border border-rose-400">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <AlertCircle className="h-4 w-4 shrink-0 text-white" />
                  <div className="text-xs min-w-0">
                    <p className="font-bold">পণ্যটি দোকানে সেভ করা নেই!</p>
                    <p className="text-[10px] text-rose-100 font-mono truncate">বারকোড: {unrecognizedCode}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setUnrecognizedCode(null)}
                  className="px-2 py-1 rounded bg-white/20 text-white text-[11px] font-bold cursor-pointer shrink-0"
                >
                  বাতিল
                </button>
              </div>
              {onQuickAddProduct && (
                <button
                  type="button"
                  onClick={() => {
                    const code = unrecognizedCode;
                    setUnrecognizedCode(null);
                    stopCamera();
                    onClose();
                    onQuickAddProduct(code);
                  }}
                  className="w-full py-1.5 px-3 rounded-lg bg-white text-rose-700 hover:bg-rose-50 font-black text-xs flex items-center justify-center gap-1.5 shadow cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>এই বারকোড দিয়ে নতুন পণ্য সেভ ও কার্টে নিন</span>
                </button>
              )}
            </div>
          )}

          {/* Camera Error / Permission / Photo Fallback Overlay */}
          {cameraError && (
            <div className="absolute inset-0 bg-slate-950/95 flex flex-col items-center justify-center p-4 text-center z-20">
              {isHttpBlocked ? (
                <div className="space-y-2.5 max-w-sm">
                  <Lock className="h-7 w-7 text-amber-400 mx-auto" />
                  <h4 className="font-bold text-white text-xs">
                    মোবাইলে লাইভ ক্যামেরা চালু করতে HTTPS লিঙ্ক প্রয়োজন
                  </h4>
                  <a
                    href={httpsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 w-full py-2 px-3 rounded-xl bg-emerald-600 text-white font-black text-xs shadow"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>🔒 HTTPS লিঙ্কে ওপেন করুন</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isPhotoScanning}
                    className="w-full py-2 px-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <ImageIcon className="h-3.5 w-3.5" />
                    <span>{isPhotoScanning ? 'স্ক্যান হচ্ছে...' : '📸 বা ফোনের ক্যামেরায় ছবি তুলে স্ক্যান'}</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-2.5 max-w-sm">
                  <AlertCircle className="h-6 w-6 text-rose-400 mx-auto" />
                  <p className="text-xs text-rose-200 leading-relaxed">{cameraError}</p>
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={startCamera}
                      className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      <span>আবার ক্যামেরা চালু</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isPhotoScanning}
                      className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Camera className="h-3.5 w-3.5" />
                      <span>{isPhotoScanning ? 'স্ক্যান হচ্ছে...' : '📸 ছবি তুলে স্ক্যান'}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Scrollable Controls Section */}
        <div className="p-3.5 bg-slate-900 space-y-3 overflow-y-auto flex-1">
          
          {/* Quick Fallback Bar while live camera is running */}
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={startCamera}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="h-3 w-3" />
              <span>ক্যামেরা রিস্টার্ট</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isPhotoScanning}
              className="px-3 py-1.5 rounded-xl bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 border border-blue-500/30 text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ImageIcon className="h-3 w-3" />
              <span>{isPhotoScanning ? 'স্ক্যান হচ্ছে...' : '📸 ছবি তুলে স্ক্যান'}</span>
            </button>
          </div>

          {mode === 'pos' && lastScannedProduct ? (
            <div className="bg-gradient-to-r from-emerald-950/70 to-slate-900 p-3 rounded-2xl border-2 border-emerald-500/50 shadow-md">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-black text-emerald-400 flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>কার্টে যোগ হয়েছে (BEEP 🔔)</span>
                </span>
                <span className="text-[10px] font-mono text-slate-400 bg-slate-800 px-2 py-0.5 rounded border border-slate-700">
                  {lastScannedCode}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <img
                    src={lastScannedProduct.image}
                    alt={lastScannedProduct.name}
                    className="w-12 h-12 rounded-xl object-cover bg-white shrink-0 border border-slate-700"
                  />
                  <div className="min-w-0">
                    <h4 className="text-xs font-black text-white truncate">
                      {lastScannedProduct.name}
                    </h4>
                    <p className="text-[10px] text-slate-400 font-mono">
                      SKU: {lastScannedProduct.sku}
                    </p>
                    <p className="text-xs font-black text-blue-400 font-mono mt-0.5">
                      {formatMoney(lastScannedProduct.sellingPrice)}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-1 shrink-0">
                  <span className="text-[10px] text-slate-400 font-bold uppercase">পরিমাণ:</span>
                  <div className="flex items-center border border-slate-700 rounded-xl bg-slate-800 overflow-hidden">
                    <button
                      type="button"
                      onClick={() => onUpdateQuantity?.(lastScannedProduct.id, -1)}
                      className="p-1.5 hover:bg-slate-700 text-slate-300 cursor-pointer"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="px-3 text-xs font-black font-mono text-emerald-400 bg-slate-900/80">
                      {currentScannedQty}
                    </span>
                    <button
                      type="button"
                      onClick={() => onUpdateQuantity?.(lastScannedProduct.id, +1)}
                      className="p-1.5 hover:bg-slate-700 text-slate-300 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="py-2 px-3 rounded-2xl bg-slate-800/60 border border-slate-800 text-center">
              <p className="text-xs font-bold text-slate-300">
                ক্যামেরার সামনে পণ্যের বারকোড ধরুন
              </p>
              <p className="text-[10px] text-slate-400 mt-0.5">
                {mode === 'capture'
                  ? 'কোড শনাক্ত হওয়া মাত্রই পণ্যের ফর্মে অটো বসে যাবে'
                  : 'একের পর এক যত খুশি পণ্য স্ক্যান করতে পারবেন'}
              </p>
            </div>
          )}

          {/* Manual Input Form */}
          <form onSubmit={handleManualSubmit} className="flex gap-1.5">
            <input
              type="text"
              placeholder="অথবা বারকোড নাম্বার লিখে চাপুন..."
              value={manualCode}
              onChange={e => setManualCode(e.target.value)}
              className="flex-1 text-sm sm:text-xs px-3 py-2 rounded-xl border border-slate-700 bg-slate-800 text-white placeholder-slate-500 font-mono focus:border-blue-500 focus:outline-none"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold cursor-pointer shrink-0"
            >
              {mode === 'capture' ? 'বসান' : 'যোগ'}
            </button>
          </form>

          {mode === 'pos' && (
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 scrollbar-none text-[10px]">
              <span className="text-slate-500 font-bold uppercase shrink-0">ক্লিক টেস্ট:</span>
              {products.slice(0, 4).map(p => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    lockedBarcodeRef.current = null;
                    handleBarcodeDecoded(p.barcode);
                  }}
                  className="px-2 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 font-mono shrink-0 cursor-pointer"
                >
                  <span>{p.name.split(' ')[0]}</span> ({formatMoney(p.sellingPrice)})
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Bottom Cart Status Bar (POS mode only) */}
        {mode === 'pos' && (
          <div className="p-3 bg-slate-950 border-t border-slate-800 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-blue-600/20 text-blue-400 flex items-center justify-center">
                <ShoppingBag className="h-5 w-5" />
              </div>
              <div>
                <span className="text-xs font-bold text-white block">
                  {cartCount > 0 ? `কার্টে মোট ${cartCount} টি পণ্য` : 'কার্ট খালি আছে'}
                </span>
                <span className="text-xs font-mono font-black text-amber-300">
                  মোট বিল: {formatMoney(cartTotal)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                stopCamera();
                onClose();
                onViewCart?.();
              }}
              className={`px-4 py-2.5 rounded-xl font-black text-xs flex items-center gap-1.5 shadow-lg cursor-pointer transition-all ${
                cartCount > 0
                  ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white'
                  : 'bg-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              <span>🧾 স্লিপ ও পেমেন্ট</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
