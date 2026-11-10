import JsBarcode from 'jsbarcode';

/**
 * Generate a crisp, scannable Code128 Barcode as an SVG string.
 * Native SVG renders at 100% vector resolution and scans instantly on all cameras & barcode guns.
 */
export function generateBarcodeSvg(
  text: string, 
  options?: { width?: number; height?: number; displayValue?: boolean; fontSize?: number }
): string {
  try {
    if (typeof document === 'undefined') return '';
    const cleanText = (text || '').trim();
    if (!cleanText) return '';

    const svgNode = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    JsBarcode(svgNode, cleanText, {
      format: 'CODE128',
      width: options?.width || 1.8,
      height: options?.height || 42,
      displayValue: options?.displayValue !== undefined ? options.displayValue : true,
      font: 'monospace',
      fontSize: options?.fontSize || 12,
      textMargin: 2,
      margin: 4,
    });
    return new XMLSerializer().serializeToString(svgNode);
  } catch (err) {
    console.error('Failed to generate barcode SVG:', err);
    return `<div style="font-family:monospace; font-size:12px; font-weight:bold; text-align:center;">${text}</div>`;
  }
}

/**
 * Generate a PNG Data URL of the barcode.
 */
export function generateBarcodeDataUrl(
  text: string, 
  options?: { width?: number; height?: number; displayValue?: boolean }
): string {
  try {
    if (typeof document === 'undefined') return '';
    const cleanText = (text || '').trim();
    if (!cleanText) return '';

    const canvas = document.createElement('canvas');
    JsBarcode(canvas, cleanText, {
      format: 'CODE128',
      width: options?.width || 2,
      height: options?.height || 45,
      displayValue: options?.displayValue !== undefined ? options.displayValue : true,
      font: 'monospace',
      fontSize: 12,
      textMargin: 2,
      margin: 6,
    });
    return canvas.toDataURL('image/png');
  } catch (err) {
    console.error('Failed to generate barcode DataURL:', err);
    return '';
  }
}
