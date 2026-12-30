import {
  MultiFormatReader,
  BarcodeFormat,
  DecodeHintType,
  HTMLCanvasElementLuminanceSource,
  BinaryBitmap,
  HybridBinarizer,
} from '@zxing/library';
import { Product } from '../types';

export interface DecodeBarcodeResult {
  success: boolean;
  code?: string;
  format?: string;
  method?: string;
  previewUrl?: string;
  error?: string;
}

/**
 * Configure hints for ZXing MultiFormatReader
 */
function createZxingReader(): MultiFormatReader {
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
    BarcodeFormat.DATA_MATRIX,
  ]);
  hints.set(DecodeHintType.TRY_HARDER, true);
  const reader = new MultiFormatReader();
  reader.setHints(hints);
  return reader;
}

function decodeCanvasWithZxing(reader: MultiFormatReader, canvas: HTMLCanvasElement) {
  const luminanceSource = new HTMLCanvasElementLuminanceSource(canvas);
  const binaryBitmap = new BinaryBitmap(new HybridBinarizer(luminanceSource));
  return reader.decode(binaryBitmap);
}

/**
 * Scale and draw an image element to a canvas with a max dimension constraint.
 * Preserves aspect ratio while avoiding the line-width overflow issues of 12MP-50MP phone cameras.
 */
function drawScaledToCanvas(
  img: HTMLImageElement | ImageBitmap,
  maxDimension: number = 1200
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  let width = img.width;
  let height = img.height;

  if (width > maxDimension || height > maxDimension) {
    if (width > height) {
      height = Math.round((height * maxDimension) / width);
      width = maxDimension;
    } else {
      width = Math.round((width * maxDimension) / height);
      height = maxDimension;
    }
  }

  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (ctx) {
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, width, height);
  }
  return canvas;
}

/**
 * Rotate a canvas by 90 degrees clockwise
 */
function rotateCanvas(sourceCanvas: HTMLCanvasElement, angleDegrees: number): HTMLCanvasElement {
  const rotated = document.createElement('canvas');
  const ctx = rotated.getContext('2d', { willReadFrequently: true });
  if (!ctx) return sourceCanvas;

  if (angleDegrees === 90 || angleDegrees === 270) {
    rotated.width = sourceCanvas.height;
    rotated.height = sourceCanvas.width;
  } else {
    rotated.width = sourceCanvas.width;
    rotated.height = sourceCanvas.height;
  }

  ctx.translate(rotated.width / 2, rotated.height / 2);
  ctx.rotate((angleDegrees * Math.PI) / 180);
  ctx.drawImage(sourceCanvas, -sourceCanvas.width / 2, -sourceCanvas.height / 2);
  return rotated;
}

/**
 * Enhance canvas contrast & sharpen edges for barcode binarization
 */
function enhanceCanvasContrast(sourceCanvas: HTMLCanvasElement): HTMLCanvasElement {
  const enhanced = document.createElement('canvas');
  enhanced.width = sourceCanvas.width;
  enhanced.height = sourceCanvas.height;
  const ctx = enhanced.getContext('2d', { willReadFrequently: true });
  if (!ctx) return sourceCanvas;

  ctx.drawImage(sourceCanvas, 0, 0);
  const imgData = ctx.getImageData(0, 0, enhanced.width, enhanced.height);
  const d = imgData.data;

  // Simple grayscale + contrast stretch
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i];
    const g = d[i + 1];
    const b = d[i + 2];
    const gray = 0.299 * r + 0.587 * g + 0.114 * b;
    // Contrast curve
    const contrast = gray > 140 ? 255 : gray < 100 ? 0 : (gray - 100) * (255 / 40);
    d[i] = contrast;
    d[i + 1] = contrast;
    d[i + 2] = contrast;
  }

  ctx.putImageData(imgData, 0, 0);
  return enhanced;
}

/**
 * Crop the center region of a canvas (focusing on the target barcode)
 */
function cropCenterCanvas(sourceCanvas: HTMLCanvasElement, cropRatio: number = 0.65): HTMLCanvasElement {
  const cropped = document.createElement('canvas');
  const cropW = Math.round(sourceCanvas.width * cropRatio);
  const cropH = Math.round(sourceCanvas.height * cropRatio);
  const startX = Math.round((sourceCanvas.width - cropW) / 2);
  const startY = Math.round((sourceCanvas.height - cropH) / 2);

  cropped.width = cropW;
  cropped.height = cropH;
  const ctx = cropped.getContext('2d', { willReadFrequently: true });
  if (ctx) {
    ctx.drawImage(sourceCanvas, startX, startY, cropW, cropH, 0, 0, cropW, cropH);
  }
  return cropped;
}

/**
 * Decode barcode from an image file (e.g. from camera capture or upload)
 * Uses high-performance multi-strategy pipeline:
 * 1. Native BarcodeDetector API (built-in hardware vision on Android Chrome)
 * 2. ZXing BrowserMultiFormatReader on scaled canvas
 * 3. ZXing on 90° rotated canvas (handles phone held portrait for horizontal barcode)
 * 4. ZXing on 270° rotated canvas
 * 5. ZXing with contrast enhancement & binarization
 * 6. ZXing on center-cropped region
 */
export async function decodeBarcodeFromFile(file: File | Blob): Promise<DecodeBarcodeResult> {
  let objectUrl = '';
  try {
    objectUrl = URL.createObjectURL(file);

    // 1. Load image element
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = err => reject(err);
      el.src = objectUrl;
    });

    // Strategy 1: Native BarcodeDetector (Supported in Chrome Android natively)
    if (typeof window !== 'undefined' && 'BarcodeDetector' in window) {
      try {
        const detector = new (window as any).BarcodeDetector({
          formats: [
            'code_128',
            'code_39',
            'code_93',
            'ean_13',
            'ean_8',
            'qr_code',
            'upc_a',
            'upc_e',
            'itf'
          ],
        });
        const barcodes = await detector.detect(img);
        if (barcodes && barcodes.length > 0) {
          const raw = barcodes[0].rawValue?.trim();
          if (raw) {
            return {
              success: true,
              code: raw,
              format: barcodes[0].format || 'CODE_128',
              method: 'Native BarcodeDetector',
              previewUrl: objectUrl,
            };
          }
        }
      } catch (err) {
        console.warn('Native BarcodeDetector pass failed:', err);
      }
    }

    // Strategy 2: ZXing on normalized scaled canvas (1200px max)
    const reader = createZxingReader();
    const scaledCanvas = drawScaledToCanvas(img, 1200);

    try {
      const res = decodeCanvasWithZxing(reader, scaledCanvas);
      if (res && res.getText()) {
        return {
          success: true,
          code: res.getText().trim(),
          format: res.getBarcodeFormat()?.toString() || 'CODE_128',
          method: 'ZXing (Scaled)',
          previewUrl: objectUrl,
        };
      }
    } catch {}

    // Strategy 3: ZXing on 90-degree rotated canvas (Phone held in portrait)
    try {
      const rot90 = rotateCanvas(scaledCanvas, 90);
      const res = decodeCanvasWithZxing(reader, rot90);
      if (res && res.getText()) {
        return {
          success: true,
          code: res.getText().trim(),
          format: res.getBarcodeFormat()?.toString() || 'CODE_128',
          method: 'ZXing (90° Rotation)',
          previewUrl: objectUrl,
        };
      }
    } catch {}

    // Strategy 4: ZXing on 270-degree rotated canvas
    try {
      const rot270 = rotateCanvas(scaledCanvas, 270);
      const res = decodeCanvasWithZxing(reader, rot270);
      if (res && res.getText()) {
        return {
          success: true,
          code: res.getText().trim(),
          format: res.getBarcodeFormat()?.toString() || 'CODE_128',
          method: 'ZXing (270° Rotation)',
          previewUrl: objectUrl,
        };
      }
    } catch {}

    // Strategy 5: ZXing with enhanced contrast (useful in low light or glare)
    try {
      const contrastCanvas = enhanceCanvasContrast(scaledCanvas);
      const res = decodeCanvasWithZxing(reader, contrastCanvas);
      if (res && res.getText()) {
        return {
          success: true,
          code: res.getText().trim(),
          format: res.getBarcodeFormat()?.toString() || 'CODE_128',
          method: 'ZXing (High Contrast)',
          previewUrl: objectUrl,
        };
      }
    } catch {}

    // Strategy 6: ZXing on center crop (zoom in on the target)
    try {
      const centerCrop = cropCenterCanvas(scaledCanvas, 0.7);
      const res = decodeCanvasWithZxing(reader, centerCrop);
      if (res && res.getText()) {
        return {
          success: true,
          code: res.getText().trim(),
          format: res.getBarcodeFormat()?.toString() || 'CODE_128',
          method: 'ZXing (Center Crop)',
          previewUrl: objectUrl,
        };
      }
    } catch {}

    return {
      success: false,
      previewUrl: objectUrl,
      error: 'ছবিতে কোনো স্পষ্ট বারকোড শনাক্ত করা যায়নি। ভালো আলোতে এবং একটু কাছে থেকে পরিষ্কার ছবি তুলুন।',
    };
  } catch (err: any) {
    return {
      success: false,
      previewUrl: objectUrl,
      error: err?.message || 'ছবি প্রসেস করার সময় সমস্যা হয়েছে।',
    };
  }
}

/**
 * Intelligent product matching by barcode / SKU.
 * Supports exact match, case-insensitive match, and leading-zero tolerance (UPC-A vs EAN-13).
 */
export function matchProductBarcode(products: Product[], scannedText: string): Product | undefined {
  if (!scannedText) return undefined;
  const clean = scannedText.trim().toLowerCase();
  if (!clean) return undefined;

  // 1. Exact match on barcode or sku
  let matched = products.find(p => 
    p.barcode?.trim().toLowerCase() === clean || 
    p.sku?.trim().toLowerCase() === clean
  );
  if (matched) return matched;

  // 2. Tolerance for leading zero differences (e.g. 0890123... vs 890123...)
  const strippedScanned = clean.replace(/^0+/, '');
  if (strippedScanned.length >= 4) {
    matched = products.find(p => {
      const b = (p.barcode || '').trim().toLowerCase().replace(/^0+/, '');
      return b === strippedScanned;
    });
    if (matched) return matched;
  }

  // 3. Substring matching if scan length is sufficiently long (>= 6 digits)
  if (clean.length >= 6) {
    matched = products.find(p => {
      const b = (p.barcode || '').trim().toLowerCase();
      return b.length >= 6 && (clean.includes(b) || b.includes(clean));
    });
    if (matched) return matched;
  }

  return undefined;
}
