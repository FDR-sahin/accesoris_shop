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
  Sparkles,
  Barcode
} from 'lucide-react';
import { Product, CartItem } from '../../../types';
import { matchProductBarcode } from '../../../utils/barcodeDecoder';
import { BrowserMultiFormatReader, BarcodeFormat, DecodeHintType } from '@zxing/library';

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
  const [isLiveActive, setIsLiveActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isHttpBlocked, setIsHttpBlocked] = useState(false);
  
  // Last Scanned Item state
  const [lastScannedProduct, setLastScannedProduct] = useState<Product | null>(null);
  const [lastScannedCode, setLastScannedCode] = useState<string | null>(null);
  const [unrecognizedCode, setUnrecognizedCode] = useState<string | null>(null);
  const [manualCode, setManualCode] = useState('');
  
  // Flash / Torch
  const [torchOn, setTorchOn] = useState(false);
  const [hasTorch, setHasTorch] = useState(false);

  // Scan locking refs to prevent runaway rapid firing
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const barcodeDetectorRef = useRef<any>(null);
  const zxingReaderRef = useRef<BrowserMultiFormatReader | null>(null);

  // Anti-runaway scan control refs
  const lockedBarcodeRef = useRef<string | null>(null);
  const noBarcodeFramesCountRef = useRef<number>(0);
  const isCooldownRef = useRef<boolean>(false);

  // Audio Beep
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

  /**
   * Handle when a barcode is resolved by camera stream or manual input
   */
  const handleBarcodeDecoded = useCallback((rawCode: string) => {
    const clean = (rawCode || '').trim();
    if (!clean) return;

    // ANTI-RUNAWAY CHECK:
    // If this barcode is currently locked (i.e. camera is still pointing at the same item),
    // do NOT add it again!
    if (lockedBarcodeRef.current === clean || isCooldownRef.current) {
      noBarcodeFramesCountRef.current = 0;
      return;
    }

    // Lock on this barcode so holding the camera there doesn't spam additions
    lockedBarcodeRef.current = clean;
    isCooldownRef.current = true;
    noBarcodeFramesCountRef.current = 0;

    // Temporary cool-down so user has time to view the added item
    setTimeout(() => {
      isCooldownRef.current = false;
    }, 1200);

    playBeep();

    if (mode === 'capture' && onBarcodeCaptured) {
      onBarcodeCaptured(clean);
      onClose();
      return;
    }

    const matched = matchProductBarcode(products, clean);
    if (matched) {
      setUnrecognizedCode(null);
      setLastScannedProduct(matched);
      setLastScannedCode(clean);
      onProductScanned?.(matched);
    } else {
      setUnrecognizedCode(clean);
      setLastScannedProduct(null);
      setLastScannedCode(clean);
    }
  }, [products, onProductScanned, playBeep, mode, onBarcodeCaptured, onClose]);

  /**
   * Start Live Camera Stream & Detection Loop
   */
  const startCamera = useCallback(async () => {
    setCameraError(null);
    setIsHttpBlocked(false);

    const isSecure = window.isSecureContext || window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    if (!isSecure && !navigator.mediaDevices?.getUserMedia) {
      setIsHttpBlocked(true);
      setCameraError('ব্রাউজার সিকিউরিটি পলিসির কারণে Wi-Fi তে লাইভ ক্যামেরা চালাতে HTTPS লিঙ্ক প্রয়োজন।');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: 'environment' },
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });

      streamRef.current = stream;

      const track = stream.getVideoTracks()[0];
      const capabilities = track.getCapabilities ? (track.getCapabilities() as any) : null;
      if (capabilities && 'torch' in capabilities) {
        setHasTorch(true);
      }

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setIsLiveActive(true);

        if ('BarcodeDetector' in window) {
          try {
            barcodeDetectorRef.current = new (window as any).BarcodeDetector({
              formats: ['code_128', 'ean_13', 'ean_8', 'code_39', 'upc_a', 'upc_e', 'qr_code'],
            });
          } catch {}
        }

        // Real-time detection loop
        const scanFrame = async () => {
          if (!videoRef.current || videoRef.current.readyState < 2) {
            animFrameRef.current = requestAnimationFrame(scanFrame);
            return;
          }

          if (barcodeDetectorRef.current) {
            try {
              const barcodes = await barcodeDetectorRef.current.detect(videoRef.current);
              if (barcodes && barcodes.length > 0 && barcodes[0].rawValue) {
                const foundCode = barcodes[0].rawValue.trim();
                noBarcodeFramesCountRef.current = 0;

                // If a DIFFERENT barcode is seen, unlock immediately and scan the new item!
                if (lockedBarcodeRef.current && lockedBarcodeRef.current !== foundCode) {
                  lockedBarcodeRef.current = null;
                }

                handleBarcodeDecoded(foundCode);
              } else {
                // If no barcode seen for 25 consecutive frames (~1 second), clear lock so the same item can be rescanned if needed
                noBarcodeFramesCountRef.current += 1;
                if (noBarcodeFramesCountRef.current > 25) {
                  lockedBarcodeRef.current = null;
                }
              }
            } catch {}
          }

          animFrameRef.current = requestAnimationFrame(scanFrame);
        };

        if (barcodeDetectorRef.current) {
          animFrameRef.current = requestAnimationFrame(scanFrame);
        } else {
          const hints = new Map<DecodeHintType, any>();
          hints.set(DecodeHintType.POSSIBLE_FORMATS, [
            BarcodeFormat.CODE_128,
            BarcodeFormat.EAN_13,
            BarcodeFormat.EAN_8,
            BarcodeFormat.CODE_39,
            BarcodeFormat.UPC_A,
          ]);
          hints.set(DecodeHintType.TRY_HARDER, true);
          const reader = new BrowserMultiFormatReader(hints);
          zxingReaderRef.current = reader;

          reader.decodeFromVideoElementContinuously(videoRef.current, (result) => {
            if (result && result.getText()) {
              const foundCode = result.getText().trim();
              if (lockedBarcodeRef.current && lockedBarcodeRef.current !== foundCode) {
                lockedBarcodeRef.current = null;
              }
              handleBarcodeDecoded(foundCode);
            }
          });
        }
      }
    } catch (err: any) {
      setIsLiveActive(false);
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setCameraError('ক্যামেরা ব্যবহারের অনুমতি দেওয়া হয়নি। ব্রাউজার সেটিং থেকে ক্যামেরার অনুমতি দিন।');
      } else if (!window.isSecureContext && window.location.protocol === 'http:') {
        setIsHttpBlocked(true);
        setCameraError('ব্রাউজার সিকিউরিটি পলিসির কারণে Wi-Fi তে লাইভ ক্যামেরা চালাতে HTTPS প্রয়োজন।');
      } else {
        setCameraError('ক্যামেরা চালু করা সম্ভব হয়নি। অনুগ্রহ করে ক্যামেরা চেক করুন।');
      }
    }
  }, [handleBarcodeDecoded]);

  const stopCamera = useCallback(() => {
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    if (zxingReaderRef.current) {
      try {
        zxingReaderRef.current.reset();
      } catch {}
      zxingReaderRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsLiveActive(false);
    setTorchOn(false);
    lockedBarcodeRef.current = null;
  }, []);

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

  useEffect(() => {
    if (isOpen) {
      setLastScannedProduct(null);
      setLastScannedCode(null);
      setUnrecognizedCode(null);
      lockedBarcodeRef.current = null;
      const t = setTimeout(() => {
        startCamera();
      }, 100);
      return () => {
        clearTimeout(t);
        stopCamera();
      };
    } else {
      stopCamera();
    }
  }, [isOpen, startCamera, stopCamera]);

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualCode.trim()) {
      lockedBarcodeRef.current = null;
      handleBarcodeDecoded(manualCode.trim());
      setManualCode('');
    }
  };

  // Find quantity of last scanned product currently in cart
  const lastScannedCartItem = lastScannedProduct
    ? cart.find(item => item.product.id === lastScannedProduct.id)
    : null;

  const currentScannedQty = lastScannedCartItem?.quantity || 1;

  const httpsUrl = `https://${window.location.hostname}:5443/`;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/90 backdrop-blur-md">
      <div className="relative w-full max-w-lg bg-slate-900 rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[96vh] border border-slate-800">
        
          {/* Header */}
        <div className="flex items-center justify-between px-5 py-3 bg-slate-900/95 border-b border-slate-800 text-white z-20">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
            <div>
              <h3 className="font-black text-sm text-white flex items-center gap-1.5">
                <span>{mode === 'capture' ? 'পণ্যের বারকোড স্ক্যান করুন' : 'সুপারশপ বারকোড স্ক্যানার'}</span>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-400 font-mono px-1.5 py-0.2 rounded border border-emerald-500/30">LIVE</span>
              </h3>
              <p className="text-[10px] text-slate-400">
                {mode === 'capture'
                  ? 'সাবান, ফেসওয়াশ বা প্যাকেটের গায়ে থাকা বারকোডে ক্যামেরা ধরুন'
                  : 'বারকোড সামনে ধরলেই স্ক্যান হবে (অটো রানঅ্যাওয়ে বন্ধ)'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {hasTorch && (
              <button
                type="button"
                onClick={toggleTorch}
                className={`p-2 rounded-xl transition-colors cursor-pointer ${
                  torchOn ? 'bg-amber-400 text-slate-950 shadow-md shadow-amber-400/30' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
                title="টর্চ লাইট"
              >
                <Flashlight className="h-4 w-4" />
              </button>
            )}
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Live Camera Viewport (Compact aspect ratio so controls are always visible) */}
        <div className="relative w-full h-44 sm:h-52 bg-black overflow-hidden flex items-center justify-center border-b border-slate-800">
          <video
            ref={videoRef}
            className="w-full h-full object-cover"
            autoPlay
            playsInline
            muted
          />

          {/* Aiming Reticle & Animated Laser Line */}
          {isLiveActive && (
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center p-4">
              <div className="w-3/4 h-3/4 border-2 border-emerald-400/50 rounded-2xl relative shadow-2xl">
                <span className="absolute -top-1 -left-1 w-5 h-5 border-t-4 border-l-4 border-emerald-400 rounded-tl-xl" />
                <span className="absolute -top-1 -right-1 w-5 h-5 border-t-4 border-r-4 border-emerald-400 rounded-tr-xl" />
                <span className="absolute -bottom-1 -left-1 w-5 h-5 border-b-4 border-l-4 border-emerald-400 rounded-bl-xl" />
                <span className="absolute -bottom-1 -right-1 w-5 h-5 border-b-4 border-r-4 border-emerald-400 rounded-br-xl" />

                {/* Laser scan line */}
                <div className="absolute inset-x-2 h-0.5 bg-gradient-to-r from-transparent via-red-500 to-transparent shadow-[0_0_12px_#ef4444] animate-bounce" />

                <div className="absolute top-1.5 left-1/2 -translate-x-1/2 bg-black/60 backdrop-blur-xs text-[10px] text-emerald-300 font-bold px-2 py-0.5 rounded-full border border-emerald-500/30">
                  বারকোড এখানে ধরুন
                </div>
              </div>
            </div>
          )}

          {/* Unrecognized Code Alert */}
          {unrecognizedCode && (
            <div className="absolute top-2 inset-x-3 bg-rose-600 text-white p-2.5 rounded-xl shadow-xl flex flex-col gap-2 z-30 border border-rose-400 animate-in fade-in">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <AlertCircle className="h-4 w-4 shrink-0 text-white" />
                  <div className="text-xs">
                    <p className="font-bold">পণ্যটি দোকানে সেভ করা নেই!</p>
                    <p className="text-[10px] text-rose-100 font-mono">বারকোড: {unrecognizedCode}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setUnrecognizedCode(null)}
                  className="px-2 py-1 rounded bg-white/20 text-white text-[11px] font-bold cursor-pointer"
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

          {/* HTTPS block warning */}
          {cameraError && (
            <div className="absolute inset-0 bg-slate-950/95 flex flex-col items-center justify-center p-4 text-center z-10">
              {isHttpBlocked ? (
                <div className="space-y-3 max-w-sm">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center mx-auto border border-amber-500/30">
                    <Lock className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-xs">
                      মোবাইলে লাইভ ক্যামেরা চালু করতে HTTPS লিঙ্ক প্রয়োজন
                    </h4>
                    <p className="text-[11px] text-slate-300 mt-0.5">
                      নিচের বাটনে চাপ দিয়ে সরাসরি সিকিউর পোর্টে খুলুন:
                    </p>
                  </div>
                  <a
                    href={httpsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 w-full py-2.5 px-3 rounded-xl bg-emerald-600 text-white font-black text-xs shadow hover:bg-emerald-500"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>🔒 সিকিউর HTTPS মোডে ওপেন করুন (5443)</span>
                  </a>
                </div>
              ) : (
                <div className="space-y-2">
                  <AlertCircle className="h-6 w-6 text-rose-400 mx-auto" />
                  <p className="text-xs text-rose-200">{cameraError}</p>
                  <button
                    type="button"
                    onClick={startCamera}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 text-white text-xs font-bold"
                  >
                    পুনরায় চেষ্টা করুন
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Scanned Item Management Card (Gives the user full control of what is being added) */}
        <div className="p-3.5 bg-slate-900 border-b border-slate-800 space-y-3">
          
          {lastScannedProduct ? (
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

                {/* Instant Quantity Controller: [-] [Qty] [+] */}
                <div className="flex flex-col items-end gap-1 shrink-0">
                  <span className="text-[10px] text-slate-400 font-bold uppercase">পরিমাণ:</span>
                  <div className="flex items-center border border-slate-700 rounded-xl bg-slate-800 overflow-hidden shadow-inner">
                    <button
                      type="button"
                      onClick={() => onUpdateQuantity?.(lastScannedProduct.id, -1)}
                      className="p-1.5 hover:bg-slate-700 text-slate-300 cursor-pointer active:scale-95"
                      title="১টি কমান"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="px-3 text-xs font-black font-mono text-emerald-400 bg-slate-900/80">
                      {currentScannedQty}
                    </span>
                    <button
                      type="button"
                      onClick={() => onUpdateQuantity?.(lastScannedProduct.id, +1)}
                      className="p-1.5 hover:bg-slate-700 text-slate-300 cursor-pointer active:scale-95"
                      title="১টি বাড়ান"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Ready for next item button */}
              <div className="mt-2.5 pt-2 border-t border-slate-800 flex items-center justify-between text-xs">
                <span className="text-[10px] text-emerald-300/80">
                  পরবর্তী পণ্য সামনে আনলেই স্বয়ংক্রিয় স্ক্যান হবে
                </span>
                <button
                  type="button"
                  onClick={() => {
                    lockedBarcodeRef.current = null;
                    setLastScannedProduct(null);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-emerald-600/30 hover:bg-emerald-600 text-emerald-300 hover:text-white text-[11px] font-bold border border-emerald-500/30 cursor-pointer transition-colors"
                >
                  পরবর্তী পণ্য স্ক্যান 📷
                </button>
              </div>
            </div>
          ) : (
            <div className="py-2.5 px-3 rounded-2xl bg-slate-800/60 border border-slate-800 text-center">
              <p className="text-xs font-bold text-slate-300">
                ক্যামেরার সামনে পণ্যের বারকোড ধরুন
              </p>
              <p className="text-[10px] text-slate-500 mt-0.5">
                একের পর এক যত খুশি পণ্য স্ক্যান করতে পারবেন
              </p>
            </div>
          )}

          {/* Manual Input Form & Demo Chips */}
          <div className="flex gap-2">
            <form onSubmit={handleManualSubmit} className="flex-1 flex gap-1.5">
              <input
                type="text"
                placeholder="বারকোড বা SKU নাম্বার..."
                value={manualCode}
                onChange={e => setManualCode(e.target.value)}
                className="flex-1 text-xs px-3 py-1.5 rounded-xl border border-slate-700 bg-slate-800 text-white placeholder-slate-500 font-mono focus:border-blue-500 focus:outline-none"
              />
              <button
                type="submit"
                className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold cursor-pointer transition-colors shadow-xs"
              >
                যোগ
              </button>
            </form>
          </div>

          {/* Demo Barcodes (only in POS mode) */}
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
                  className="px-2 py-0.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 font-mono shrink-0 cursor-pointer"
                >
                  <span>{p.name.split(' ')[0]}</span> ({formatMoney(p.sellingPrice)})
                </button>
              ))}
            </div>
          )}

        </div>

        {/* Bottom Cart Status & View Cart / Print Slip Button */}
        {mode === 'pos' && (
          <div className="p-3.5 bg-slate-950 border-t border-slate-800 flex items-center justify-between">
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
              onClick={() => {
                onClose();
                onViewCart?.();
              }}
              className={`px-4 py-2.5 rounded-xl font-black text-xs flex items-center gap-1.5 shadow-lg cursor-pointer transition-all active:scale-95 ${
                cartCount > 0
                  ? 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-emerald-600/30'
                  : 'bg-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              <span>🧾 স্লিপ প্রিন্ট ও পেমেন্ট</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}

      </div>
    </div>
  );
};
