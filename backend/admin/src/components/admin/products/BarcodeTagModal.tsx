import React, { useState, useMemo } from 'react';
import { Product, ShopSettings } from '../../../types';
import { Modal } from '../../common/Modal';
import { Button } from '../../common/Button';
import { Printer, Tag, Check, Copy, Sliders, Smartphone, CheckCircle2 } from 'lucide-react';
import { generateBarcodeSvg } from '../../../utils/barcode';

interface BarcodeTagModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  settings: ShopSettings;
  formatMoney: (amount: number) => string;
  initialProductId?: string;
}

export const BarcodeTagModal: React.FC<BarcodeTagModalProps> = ({
  isOpen,
  onClose,
  products,
  settings,
  formatMoney,
  initialProductId,
}) => {
  const [selectedProductId, setSelectedProductId] = useState<string>(
    initialProductId || products[0]?.id || ''
  );
  const [printQuantity, setPrintQuantity] = useState<number>(8);
  const [stickerFormat, setStickerFormat] = useState<'a4' | 'single'>('a4');
  const [showPrice, setShowPrice] = useState<boolean>(true);
  const [showShopName, setShowShopName] = useState<boolean>(true);

  const selectedProduct = useMemo(() => {
    return products.find(p => p.id === selectedProductId) || products[0];
  }, [products, selectedProductId]);

  const barcodeSvgString = useMemo(() => {
    if (!selectedProduct) return '';
    return generateBarcodeSvg(selectedProduct.barcode, {
      width: 1.8,
      height: 42,
      displayValue: true,
      fontSize: 12,
    });
  }, [selectedProduct]);

  if (!isOpen || !selectedProduct) return null;

  const handlePrint = () => {
    const printWindow = window.open('', '_blank', 'width=750,height=900');
    if (!printWindow) {
      window.print();
      return;
    }

    const singleTagHtml = `
      <div class="tag-card">
        ${showShopName ? `<div class="shop-title">${settings.shopName}</div>` : ''}
        <div class="prod-name">${selectedProduct.name}</div>
        <div class="sku-text">SKU: ${selectedProduct.sku}</div>
        
        <div class="barcode-wrapper">
          ${barcodeSvgString}
        </div>

        ${showPrice ? `
        <div class="price-row">
          <span class="mrp-label">MRP:</span>
          <span class="price-val">${formatMoney(selectedProduct.sellingPrice)}</span>
        </div>
        <div class="vat-note">Inclusive of all taxes</div>
        ` : ''}
      </div>
    `;

    const tagsHtml = Array.from({ length: printQuantity })
      .map(() => singleTagHtml)
      .join('');

    const pageStyle = stickerFormat === 'single' ? `
      @page { margin: 0; size: 50mm 32mm; }
      body {
        margin: 0;
        padding: 4px;
        width: 50mm;
        box-sizing: border-box;
      }
      .tag-card {
        width: 100%;
        box-sizing: border-box;
        border: none;
        page-break-after: always;
        padding: 4px 6px;
      }
    ` : `
      @page { margin: 8mm; size: A4 portrait; }
      body {
        margin: 0;
        padding: 8px;
        background: #fff;
      }
      .grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 8px;
      }
      .tag-card {
        border: 1px dashed #bbb;
        page-break-inside: avoid;
        padding: 8px 10px;
      }
    `;

    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8" />
          <title>বারকোড স্টিকার - ${selectedProduct.name}</title>
          <style>
            ${pageStyle}
            body {
              font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
              color: #111;
            }
            .tag-card {
              border-radius: 6px;
              text-align: center;
              background: #fff;
              box-sizing: border-box;
            }
            .shop-title {
              font-size: 10px;
              font-weight: 800;
              text-transform: uppercase;
              letter-spacing: 0.5px;
              color: #1e293b;
              border-bottom: 1px solid #e2e8f0;
              padding-bottom: 2px;
              margin-bottom: 3px;
            }
            .prod-name {
              font-size: 11px;
              font-weight: 700;
              line-height: 1.2;
              max-height: 26px;
              overflow: hidden;
              margin-bottom: 2px;
              color: #0f172a;
            }
            .sku-text {
              font-size: 9px;
              font-family: monospace;
              color: #64748b;
            }
            .barcode-wrapper {
              margin: 4px 0;
              display: flex;
              justify-content: center;
              align-items: center;
            }
            .barcode-wrapper svg {
              max-width: 100%;
              height: auto;
            }
            .price-row {
              display: flex;
              justify-content: center;
              align-items: baseline;
              gap: 4px;
              margin-top: 3px;
              padding-top: 2px;
              border-top: 1px solid #f1f5f9;
            }
            .mrp-label { font-size: 9px; font-weight: bold; color: #475569; }
            .price-val { font-size: 13px; font-weight: 900; color: #000; font-family: monospace; }
            .vat-note { font-size: 8px; color: #64748b; margin-top: 1px; }
          </style>
        </head>
        <body>
          ${stickerFormat === 'single' ? tagsHtml : `<div class="grid">${tagsHtml}</div>`}
          <script>
            window.onload = function() {
              window.print();
            };
          </script>
        </body>
      </html>
    `;

    printWindow.document.write(html);
    printWindow.document.close();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="🏷️ পণ্যের আসল বারকোড স্টিকার জেনারেটর"
      subtitle="সুপারশপের মতো ১০০% স্ক্যানযোগ্য আসল কোড-১২৮ বারকোড তৈরি ও লেবেল প্রিন্ট"
      size="lg"
      footer={
        <div className="flex items-center justify-between w-full">
          <div className="text-xs text-slate-500">
            মোট প্রিন্ট হবে: <strong className="text-slate-900 font-mono">{printQuantity}</strong> টি স্টিকার
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={onClose}>
              বাতিল
            </Button>
            <Button
              variant="primary"
              size="sm"
              icon={<Printer className="h-4 w-4" />}
              onClick={handlePrint}
              className="bg-blue-600 hover:bg-blue-700"
            >
              🖨️ স্টিকার প্রিন্ট করুন ({printQuantity} কপি)
            </Button>
          </div>
        </div>
      }
    >
      <div className="space-y-4">
        {/* Product Selector */}
        <div>
          <label className="text-xs font-bold text-slate-700 block mb-1">
            কোন পণ্যের বারকোড স্টিকার প্রিন্ট করবেন:
          </label>
          <select
            value={selectedProductId}
            onChange={e => setSelectedProductId(e.target.value)}
            className="w-full text-xs font-medium px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900 shadow-2xs"
          >
            {products.map(p => (
              <option key={p.id} value={p.id}>
                {p.name} — বারকোড: {p.barcode} (বিক্রয়মূল্য: {formatMoney(p.sellingPrice)})
              </option>
            ))}
          </select>
        </div>

        {/* Options Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-slate-50 rounded-2xl border border-slate-200">
          <div>
            <label className="text-[11px] font-bold text-slate-600 block mb-1">
              স্টিকার প্রিন্ট সাইজ ও ফরম্যাট:
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => setStickerFormat('a4')}
                className={`py-2 px-2.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                  stickerFormat === 'a4'
                    ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                📄 A4 পেপার গ্রিড (Sheet)
              </button>
              <button
                type="button"
                onClick={() => setStickerFormat('single')}
                className={`py-2 px-2.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                  stickerFormat === 'single'
                    ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                🏷️ থার্মাল স্টিকার (50×32mm)
              </button>
            </div>
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-600 block mb-1">
              কয়টি স্টিকার প্রিন্ট করবেন:
            </label>
            <div className="flex items-center gap-1.5">
              {[1, 4, 8, 12, 24].map(q => (
                <button
                  key={q}
                  type="button"
                  onClick={() => setPrintQuantity(q)}
                  className={`flex-1 py-2 rounded-xl text-xs font-bold font-mono border transition-colors cursor-pointer ${
                    printQuantity === q
                      ? 'bg-slate-900 text-amber-300 border-slate-900 shadow-xs'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Live Sticker Preview Card */}
        <div className="border border-slate-200 rounded-2xl p-4 bg-slate-100 flex flex-col items-center">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 mb-2.5">
            🔍 স্টিকার লাইভ প্রিভিউ (ফোন দিয়ে এখনই স্ক্যান করে পরখ করতে পারেন):
          </span>

          <div className="w-64 bg-white border border-slate-300 shadow-md rounded-xl p-3.5 text-center transition-transform hover:scale-102">
            <h5 className="text-[10px] font-extrabold uppercase tracking-wider text-slate-600 border-b border-slate-100 pb-1 mb-1">
              {settings.shopName}
            </h5>
            <h4 className="text-xs font-extrabold text-slate-900 truncate">
              {selectedProduct.name}
            </h4>
            <span className="text-[9px] font-mono text-slate-400 block mb-1">
              SKU: {selectedProduct.sku}
            </span>

            {/* Real SVG Barcode */}
            <div
              className="my-1.5 flex justify-center overflow-hidden"
              dangerouslySetInnerHTML={{ __html: barcodeSvgString }}
            />

            <div className="flex items-baseline justify-center gap-1.5 pt-1 border-t border-slate-100">
              <span className="text-[10px] font-bold text-slate-500">MRP:</span>
              <span className="text-sm font-black text-blue-600 font-mono">
                {formatMoney(selectedProduct.sellingPrice)}
              </span>
            </div>
            <span className="text-[8px] text-slate-400 block mt-0.5">
              Inclusive of all taxes
            </span>
          </div>

          <p className="text-[11px] text-emerald-700 font-bold mt-2.5 flex items-center gap-1">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
            <span>এটি ১০০% আসল কোড-১২৮ বারকোড। যেকোনো ক্যামেরা বা বারকোড গান এটি পড়তে পারবে।</span>
          </p>
        </div>
      </div>
    </Modal>
  );
};
