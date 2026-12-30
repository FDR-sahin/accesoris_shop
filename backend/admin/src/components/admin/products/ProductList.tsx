import React, { useState, useMemo } from 'react';
import { useApp } from '../../../context/AppContext';
import { Product, AccessoryCategory } from '../../../types';
import { 
  Plus, 
  Search, 
  Edit2, 
  Tag, 
  Barcode, 
  Boxes, 
  AlertTriangle, 
  CheckCircle2, 
  Trash2, 
  Layers, 
  Filter,
  Camera,
  Sparkles,
  RefreshCw
} from 'lucide-react';
import { Button } from '../../common/Button';
import { Badge } from '../../common/Badge';
import { Card } from '../../common/Card';
import { Modal } from '../../common/Modal';
import { Input, Select } from '../../common/Input';
import { BarcodeTagModal } from './BarcodeTagModal';
import { CameraBarcodeScanner } from '../pos/CameraBarcodeScanner';
import { adminApi } from '../../../services/api';
import { matchProductBarcode } from '../../../utils/barcodeDecoder';

const CATEGORIES: AccessoryCategory[] = [
  'Soap & Body Care',
  'Facewash & Skincare',
  'Cosmetics & Beauty',
  'Perfumes & Deodorants',
  'Grocery & Daily Needs',
  'Bags & Backpacks',
  'Wallets & Cardholders',
  'Belts',
  'Watches',
  'Sunglasses',
  'Jewelry & Cufflinks',
  'Tech & Mobile Accessories',
  'Other Accessories',
];

const IMAGE_PRESETS = [
  { label: 'Soap / Skincare', url: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600&auto=format&fit=crop&q=80' },
  { label: 'Facewash / Tube', url: 'https://images.unsplash.com/photo-1570194065650-d99fb4bedf0a?w=600&auto=format&fit=crop&q=80' },
  { label: 'Cosmetics', url: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600&auto=format&fit=crop&q=80' },
  { label: 'Perfume', url: 'https://images.unsplash.com/photo-1541643600914-78b084683601?w=600&auto=format&fit=crop&q=80' },
  { label: 'Leather Briefcase', url: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600&auto=format&fit=crop&q=80' },
  { label: 'Leather Wallet', url: 'https://images.unsplash.com/photo-1627123424574-724758594e93?w=600&auto=format&fit=crop&q=80' },
  { label: 'Leather Belt', url: 'https://images.unsplash.com/photo-1624222247344-550fb60583dc?w=600&auto=format&fit=crop&q=80' },
  { label: 'Chronograph Watch', url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80' },
  { label: 'Sunglasses', url: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=600&auto=format&fit=crop&q=80' },
  { label: 'Silver Cufflinks', url: 'https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?w=600&auto=format&fit=crop&q=80' },
  { label: 'Mobile Case', url: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=600&auto=format&fit=crop&q=80' },
];

export const ProductList: React.FC = () => {
  const { products, saveProduct, deleteProduct, formatMoney, lang, hasPermission, settings, addToast } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [stockFilter, setStockFilter] = useState<'ALL' | 'LOW' | 'OUT'>('ALL');

  // Edit / Create Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);
  const [isTagModalOpen, setIsTagModalOpen] = useState(false);
  const [selectedTagProductId, setSelectedTagProductId] = useState<string | undefined>(undefined);
  const [isBarcodeScanOpen, setIsBarcodeScanOpen] = useState(false);
  const [isLookingUpBarcode, setIsLookingUpBarcode] = useState(false);
  const [lookupBanner, setLookupBanner] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const canManage = hasPermission('products:manage');

  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      if (selectedCategory !== 'ALL' && p.category !== selectedCategory) return false;
      if (stockFilter === 'LOW' && (p.currentStock > p.alertThreshold || p.currentStock === 0)) return false;
      if (stockFilter === 'OUT' && p.currentStock > 0) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.barcode.includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [products, selectedCategory, stockFilter, searchQuery]);

  const handleOpenCreate = () => {
    const randomSku = `PRD-${Math.floor(100 + Math.random() * 900)}`;
    const randomBarcode = `890${Math.floor(100000000 + Math.random() * 900000000)}`;
    setLookupBanner(null);
    setEditingProduct({
      name: '',
      category: 'Soap & Body Care',
      brand: '',
      sku: randomSku,
      barcode: randomBarcode,
      costPrice: 0,
      sellingPrice: 0,
      currentStock: 10,
      alertThreshold: 5,
      material: '',
      warrantyPeriod: 'None',
      image: IMAGE_PRESETS[0].url,
      isActive: true,
    });
    setIsModalOpen(true);
  };

  const handleBarcodeLookup = async (rawCode: string, updateCurrentDraftOnly = false) => {
    const code = (rawCode || '').trim();
    if (!code) return;

    setIsLookingUpBarcode(true);
    setLookupBanner(null);

    try {
      // Check local list first for instant hit
      const localMatch = matchProductBarcode(products, code);
      if (localMatch && !updateCurrentDraftOnly) {
        setEditingProduct({ ...localMatch });
        setLookupBanner(`✅ "${localMatch.name}" ইতিমধ্যে দোকানে আছে! চাইলে দাম বা স্টক আপডেট করুন।`);
        setIsModalOpen(true);
        return;
      }

      const res = await adminApi.lookupBarcode(code);

      if (res.foundInShop && res.product) {
        if (updateCurrentDraftOnly && editingProduct && (editingProduct.id || (editingProduct as any)._id)) {
          setEditingProduct({ ...editingProduct, barcode: code });
        } else {
          setEditingProduct({ ...res.product });
          setLookupBanner(`✅ "${res.product.name}" ইতিমধ্যে দোকানে আছে! চাইলে স্টক বা দাম আপডেট করুন।`);
          setIsModalOpen(true);
        }
        return;
      }

      const suggestion = res.suggestion;
      const suggestedCat = (CATEGORIES.includes(suggestion?.category as AccessoryCategory)
        ? suggestion?.category
        : 'Grocery & Daily Needs') as AccessoryCategory;

      if (updateCurrentDraftOnly && editingProduct) {
        setEditingProduct({
          ...editingProduct,
          barcode: code,
          name: editingProduct.name || suggestion?.name || '',
          brand: editingProduct.brand || suggestion?.brand || '',
          image: suggestion?.image || editingProduct.image || IMAGE_PRESETS[0].url,
          category: editingProduct.name ? editingProduct.category : suggestedCat,
        });
      } else {
        const cleanTail = code.replace(/[^a-zA-Z0-9]/g, '').slice(-5) || Math.floor(1000 + Math.random() * 9000);
        setEditingProduct({
          name: suggestion?.name || '',
          category: suggestedCat,
          brand: suggestion?.brand || '',
          sku: `PRD-${cleanTail}`,
          barcode: code,
          costPrice: 0,
          sellingPrice: 0,
          currentStock: 12,
          alertThreshold: 5,
          material: suggestion?.material || '',
          warrantyPeriod: 'None',
          image: suggestion?.image || IMAGE_PRESETS[0].url,
          isActive: true,
        });
        setIsModalOpen(true);
      }

      if (res.foundOnline && suggestion?.name) {
        setLookupBanner(`🌐 অনলাইন ডাটাবেজ থেকে "${suggestion.name}" পাওয়া গেছে! শুধু কেনা/বিক্রয় দাম দিয়ে সেভ করুন।`);
      } else {
        setLookupBanner(`📦 পণ্যের আসল বারকোড (${code}) যুক্ত হয়েছে! নাম ও দাম লিখে সেভ করলেই POS-এ স্ক্যান হবে।`);
      }
    } catch {
      if (updateCurrentDraftOnly && editingProduct) {
        setEditingProduct({ ...editingProduct, barcode: code });
      } else {
        const cleanTail = code.replace(/[^a-zA-Z0-9]/g, '').slice(-5) || Math.floor(1000 + Math.random() * 9000);
        setEditingProduct({
          name: '',
          category: 'Grocery & Daily Needs',
          brand: '',
          sku: `PRD-${cleanTail}`,
          barcode: code,
          costPrice: 0,
          sellingPrice: 0,
          currentStock: 12,
          alertThreshold: 5,
          material: '',
          warrantyPeriod: 'None',
          image: IMAGE_PRESETS[0].url,
          isActive: true,
        });
        setIsModalOpen(true);
      }
      setLookupBanner(`📦 বারকোড (${code}) যুক্ত হয়েছে! নাম, দাম ও স্টক লিখে সেভ করুন।`);
    } finally {
      setIsLookingUpBarcode(false);
    }
  };

  const handleOpenEdit = (product: Product) => {
    setLookupBanner(null);
    setEditingProduct({ ...product });
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    if (!editingProduct.name?.trim()) {
      addToast('warning', 'নাম প্রয়োজন', 'অনুগ্রহ করে পণ্যের নাম লিখুন।');
      return;
    }

    try {
      setIsSaving(true);
      await saveProduct(editingProduct);
      setIsModalOpen(false);
      setEditingProduct(null);
      setLookupBanner(null);
    } catch (err: any) {
      addToast('error', 'সেভ করা যায়নি', err.message || 'পণ্য সেভ করার সময় সমস্যা হয়েছে।');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="p-3 sm:p-6 space-y-4 sm:space-y-6 bg-slate-100 min-h-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
            {lang === 'bn' ? 'পণ্য সামগ্রী ও মূল্য তালিকা' : 'Product & Pricing Catalog'}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {lang === 'bn' 
              ? 'আইটেম মাস্টার ডাটাবেজ, SKU, বারকোড, ক্রয়মূল্য এবং রি-অর্ডার লিমিট'
              : 'Master accessories database, SKU & barcode mapping, unit costs, and reorder levels.'}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
          {canManage && (
            <Button
              variant="success"
              size="sm"
              icon={<Camera className="h-4 w-4" />}
              onClick={() => setIsBarcodeScanOpen(true)}
              className="col-span-2 sm:col-span-1 justify-center"
            >
              {lang === 'bn' ? '📷 বারকোড স্ক্যান করে পণ্য যোগ' : 'Scan Barcode to Add'}
            </Button>
          )}

          <Button
            variant="outline"
            size="sm"
            icon={<Tag className="h-4 w-4 text-slate-500" />}
            onClick={() => setIsTagModalOpen(true)}
            className="justify-center"
          >
            {lang === 'bn' ? '🏷️ স্টিকার' : 'Barcode Tags'}
          </Button>

          {canManage && (
            <Button
              variant="primary"
              size="sm"
              icon={<Plus className="h-4 w-4" />}
              onClick={handleOpenCreate}
              className="justify-center"
            >
              {lang === 'bn' ? 'নতুন পণ্য' : 'Add Product'}
            </Button>
          )}
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-white p-3 sm:p-4 rounded-xl border border-slate-200/80 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 flex-1">
          {/* Search Input */}
          <div className="relative col-span-2 sm:min-w-[220px] sm:flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              placeholder={lang === 'bn' ? 'SKU, বারকোড বা নাম দিয়ে খুঁজুন...' : 'Search by name, SKU, barcode...'}
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 sm:py-1.5 text-sm sm:text-xs rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:border-blue-500"
            />
          </div>

          {/* Category Dropdown */}
          <select
            value={selectedCategory}
            onChange={e => setSelectedCategory(e.target.value)}
            className="text-xs px-2.5 py-2 sm:py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-slate-700 w-full sm:w-auto"
          >
            <option value="ALL">{lang === 'bn' ? 'সকল ক্যাটাগরি' : 'All Categories'}</option>
            {CATEGORIES.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          {/* Stock Filter */}
          <select
            value={stockFilter}
            onChange={e => setStockFilter(e.target.value as any)}
            className="text-xs px-2.5 py-2 sm:py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-slate-700 w-full sm:w-auto"
          >
            <option value="ALL">{lang === 'bn' ? 'সকল স্টক' : 'All Stock'}</option>
            <option value="LOW">{lang === 'bn' ? 'লো-স্টক' : 'Low Stock'}</option>
            <option value="OUT">{lang === 'bn' ? 'স্টক শেষ' : 'Out of Stock'}</option>
          </select>
        </div>

        <div className="text-xs text-slate-500 font-semibold">
          {lang === 'bn' ? `মোট ${filteredProducts.length} টি পণ্য` : `Showing ${filteredProducts.length} items`}
        </div>
      </div>

      {/* Mobile Cards View (< md) */}
      <div className="md:hidden space-y-2.5">
        {filteredProducts.map(product => {
          const isLow = product.currentStock > 0 && product.currentStock <= product.alertThreshold;
          const isOut = product.currentStock === 0;
          return (
            <div key={product.id} className="bg-white rounded-2xl border border-slate-200 p-3 shadow-2xs space-y-2.5">
              <div className="flex items-start gap-3">
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-14 h-14 rounded-xl object-cover bg-slate-100 border border-slate-200 shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-bold text-slate-900 leading-snug line-clamp-2">{product.name}</h3>
                    <span
                      className={`shrink-0 px-2 py-0.5 rounded-full text-[11px] font-bold ${
                        isOut
                          ? 'bg-rose-100 text-rose-700'
                          : isLow
                          ? 'bg-amber-100 text-amber-700 border border-amber-300'
                          : 'bg-emerald-100 text-emerald-700'
                      }`}
                    >
                      {product.currentStock} Pcs
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">{product.brand} • {product.category}</p>
                  <div className="flex items-center justify-between mt-1.5">
                    <span className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
                      <Barcode className="h-3 w-3" />
                      {product.barcode}
                    </span>
                    <span className="text-base font-black text-blue-600 font-mono">
                      {formatMoney(product.sellingPrice)}
                    </span>
                  </div>
                </div>
              </div>

              {canManage && (
                <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedTagProductId(product.id);
                      setIsTagModalOpen(true);
                    }}
                    className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Tag className="h-3.5 w-3.5" />
                    <span>স্টিকার</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(product)}
                    className="flex-1 py-1.5 px-3 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                    <span>{lang === 'bn' ? 'দাম/স্টক আপডেট' : 'Edit'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setProductToDelete(product)}
                    className="p-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer"
                    title="Delete"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Products Table (Desktop md+) */}
      <Card padding="none" className="hidden md:block">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Item & Brand</th>
                <th className="py-3 px-4">SKU / Barcode</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4 text-right">Cost Price</th>
                <th className="py-3 px-4 text-right">Selling Price</th>
                <th className="py-3 px-4 text-right">Gross Margin</th>
                <th className="py-3 px-4 text-center">Stock</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredProducts.map(product => {
                const margin = product.sellingPrice - product.costPrice;
                const marginPercent = Math.round((margin / product.sellingPrice) * 100);
                const isLow = product.currentStock > 0 && product.currentStock <= product.alertThreshold;
                const isOut = product.currentStock === 0;

                return (
                  <tr key={product.id} className="hover:bg-slate-50/80 transition-colors">
                    {/* Item & Brand */}
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={product.image}
                          alt={product.name}
                          className="w-10 h-10 rounded-lg object-cover bg-slate-100 border border-slate-200 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-bold text-slate-900 truncate">{product.name}</p>
                          <p className="text-[10px] text-slate-400 font-semibold uppercase">{product.brand}</p>
                        </div>
                      </div>
                    </td>

                    {/* SKU / Barcode */}
                    <td className="py-3 px-4 font-mono text-[11px]">
                      <p className="font-semibold text-slate-800">{product.sku}</p>
                      <p className="text-[10px] text-slate-400 flex items-center gap-1">
                        <Barcode className="h-3 w-3" />
                        <span>{product.barcode}</span>
                      </p>
                    </td>

                    {/* Category */}
                    <td className="py-3 px-4 text-slate-600 font-medium">
                      {product.category}
                    </td>

                    {/* Cost Price */}
                    <td className="py-3 px-4 text-right text-slate-600 font-mono">
                      {formatMoney(product.costPrice)}
                    </td>

                    {/* Selling Price */}
                    <td className="py-3 px-4 text-right font-extrabold text-slate-900 font-mono">
                      {formatMoney(product.sellingPrice)}
                    </td>

                    {/* Margin */}
                    <td className="py-3 px-4 text-right">
                      <span className="text-emerald-700 font-bold font-mono">
                        +{formatMoney(margin)}
                      </span>
                      <span className="text-[10px] text-slate-400 block font-semibold">
                        ({marginPercent}%)
                      </span>
                    </td>

                    {/* Stock */}
                    <td className="py-3 px-4 text-center">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold ${
                          isOut
                            ? 'bg-rose-100 text-rose-700'
                            : isLow
                            ? 'bg-amber-100 text-amber-700 border border-amber-300'
                            : 'bg-emerald-100 text-emerald-700'
                        }`}
                      >
                        {product.currentStock} Pcs
                      </span>
                    </td>

                    {/* Action */}
                    <td className="py-3 px-4 text-right">
                      {canManage && (
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedTagProductId(product.id);
                              setIsTagModalOpen(true);
                            }}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors cursor-pointer"
                            title="বারকোড স্টিকার প্রিন্ট করুন"
                          >
                            <Tag className="h-3.5 w-3.5" />
                          </button>
                          <Button
                            variant="ghost"
                            size="sm"
                            icon={<Edit2 className="h-3.5 w-3.5" />}
                            onClick={() => handleOpenEdit(product)}
                          >
                            {lang === 'bn' ? 'সম্পাদনা' : 'Edit'}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            icon={<Trash2 className="h-3.5 w-3.5 text-rose-600" />}
                            onClick={() => setProductToDelete(product)}
                            className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                          >
                            {lang === 'bn' ? 'ডিলিট' : 'Delete'}
                          </Button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Edit / Create Product Modal */}
      {isModalOpen && editingProduct && (
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title={editingProduct.id ? (lang === 'bn' ? 'পণ্য সম্পাদনা' : 'Edit Accessory') : (lang === 'bn' ? 'নতুন পণ্য এন্ট্রি' : 'Add New Accessory')}
          subtitle="Define product specifications, cost price, and stock limits"
          size="lg"
          footer={
            <div className="flex items-center justify-between gap-2 w-full">
              {editingProduct.id || (editingProduct as any)._id ? (
                <Button 
                  variant="danger" 
                  size="sm" 
                  type="button"
                  icon={<Trash2 className="h-3.5 w-3.5" />}
                  onClick={() => {
                    setProductToDelete(editingProduct as Product);
                    setIsModalOpen(false);
                  }}
                >
                  {lang === 'bn' ? 'পণ্য ডিলিট করুন' : 'Delete Product'}
                </Button>
              ) : <div />}
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" type="button" onClick={() => setIsModalOpen(false)}>
                  {lang === 'bn' ? 'বাতিল' : 'Cancel'}
                </Button>
                <Button variant="primary" size="sm" type="button" isLoading={isSaving} onClick={handleSave}>
                  {lang === 'bn' ? 'সংরক্ষণ করুন' : 'Save Product'}
                </Button>
              </div>
            </div>
          }
        >
          <form onSubmit={handleSave} className="space-y-4">
            {lookupBanner && (
              <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 text-xs font-semibold flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-blue-600 shrink-0" />
                <span>{lookupBanner}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Barcode field placed FIRST with instant Scan & Lookup */}
              <div className="sm:col-span-2 bg-slate-50 p-3 rounded-xl border border-slate-200">
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  পণ্যের বারকোড (Barcode / EAN) — প্যাকেটের গায়ে থাকা বারকোড স্ক্যান করুন
                </label>
                <div className="flex flex-wrap sm:flex-nowrap gap-2">
                  <div className="relative flex-1 min-w-[180px]">
                    <Barcode className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      value={editingProduct.barcode || ''}
                      onChange={e => setEditingProduct({ ...editingProduct, barcode: e.target.value })}
                      onKeyDown={e => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleBarcodeLookup(editingProduct.barcode || '', true);
                        }
                      }}
                      placeholder="বারকোড গান দিয়ে স্ক্যান করুন বা কোড লিখুন..."
                      className="w-full pl-9 pr-3 py-2 text-xs font-mono font-bold rounded-lg border border-slate-300 bg-white focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsBarcodeScanOpen(true)}
                    className="px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <Camera className="h-3.5 w-3.5" />
                    <span>📷 ক্যামেরায় স্ক্যান</span>
                  </button>
                  <button
                    type="button"
                    disabled={isLookingUpBarcode}
                    onClick={() => handleBarcodeLookup(editingProduct.barcode || '', true)}
                    className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0 disabled:opacity-50"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${isLookingUpBarcode ? 'animate-spin' : ''}`} />
                    <span>তথ্য খুঁজুন</span>
                  </button>
                </div>
              </div>

              <Input
                label={lang === 'bn' ? 'পণ্যের নাম *' : 'Product Name *'}
                required
                value={editingProduct.name || ''}
                onChange={e => setEditingProduct({ ...editingProduct, name: e.target.value })}
                placeholder="যেমন: Meril Baby Soap বা Garnier Facewash"
              />

              <Select
                label={lang === 'bn' ? 'ক্যাটাগরি' : 'Category'}
                value={editingProduct.category || 'Soap & Body Care'}
                onChange={e => setEditingProduct({ ...editingProduct, category: e.target.value as AccessoryCategory })}
                options={CATEGORIES.map(c => ({ value: c, label: c }))}
              />

              <Input
                label={lang === 'bn' ? 'ব্র্যান্ড / কোম্পানি' : 'Brand Name'}
                value={editingProduct.brand || ''}
                onChange={e => setEditingProduct({ ...editingProduct, brand: e.target.value })}
                placeholder="যেমন: Meril / Lux / Garnier"
              />

              <Input
                label={lang === 'bn' ? 'সাইজ / ওজন / বিবরণ' : 'Size / Weight / Material'}
                value={editingProduct.material || ''}
                onChange={e => setEditingProduct({ ...editingProduct, material: e.target.value })}
                placeholder="যেমন: 100g / 150ml"
              />

              <Input
                label="SKU Code"
                value={editingProduct.sku || ''}
                onChange={e => setEditingProduct({ ...editingProduct, sku: e.target.value })}
                placeholder="PRD-1001"
              />

              <Input
                label={lang === 'bn' ? 'গড় ক্রয়মূল্য (Cost Price ৳)' : 'Unit Cost Price (৳)'}
                type="number"
                min="0"
                value={editingProduct.costPrice || ''}
                onChange={e => setEditingProduct({ ...editingProduct, costPrice: Number(e.target.value) })}
              />

              <Input
                label={lang === 'bn' ? 'বিক্রয়মূল্য (Selling MRP ৳) *' : 'Selling Price (৳) *'}
                type="number"
                min="0"
                value={editingProduct.sellingPrice || ''}
                onChange={e => setEditingProduct({ ...editingProduct, sellingPrice: Number(e.target.value) })}
              />

              <Input
                label={lang === 'bn' ? 'বর্তমান মজুদ (Stock Qty)' : 'Current Stock Quantity'}
                type="number"
                min="0"
                value={editingProduct.currentStock || ''}
                onChange={e => setEditingProduct({ ...editingProduct, currentStock: Number(e.target.value) })}
              />

              <Input
                label={lang === 'bn' ? 'লো-স্টক সতর্কবার্তা লিমিট' : 'Low Stock Alert Threshold'}
                type="number"
                min="1"
                value={editingProduct.alertThreshold || ''}
                onChange={e => setEditingProduct({ ...editingProduct, alertThreshold: Number(e.target.value) })}
              />
            </div>

            {/* Quick Image Preset Picker */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-2">
                {lang === 'bn' ? 'পণ্যের ছবি (Preset বা Custom URL)' : 'Product Image (Pick Preset or Enter URL)'}
              </label>
              <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none mb-2">
                {IMAGE_PRESETS.map((preset, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setEditingProduct({ ...editingProduct, image: preset.url })}
                    className={`flex items-center gap-2 p-1.5 rounded-lg border text-xs shrink-0 cursor-pointer ${
                      editingProduct.image === preset.url
                        ? 'border-blue-600 bg-blue-50 text-blue-800'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <img src={preset.url} alt={preset.label} className="w-6 h-6 rounded object-cover" />
                    <span>{preset.label}</span>
                  </button>
                ))}
              </div>
              <input
                type="text"
                placeholder="https://..."
                value={editingProduct.image || ''}
                onChange={e => setEditingProduct({ ...editingProduct, image: e.target.value })}
                className="w-full text-xs px-3 py-2 rounded-lg border border-slate-300 bg-white"
              />
            </div>
          </form>
        </Modal>
      )}

      {/* Delete Confirmation Modal */}
      {productToDelete && (
        <Modal
          isOpen={true}
          onClose={() => setProductToDelete(null)}
          title={lang === 'bn' ? 'পণ্য ডিলিট নিশ্চিতকরণ' : 'Confirm Product Deletion'}
          size="sm"
          footer={
            <div className="flex items-center justify-end gap-2 w-full">
              <Button variant="outline" size="sm" onClick={() => setProductToDelete(null)}>
                {lang === 'bn' ? 'না, রাখুন' : 'Cancel'}
              </Button>
              <Button 
                variant="danger" 
                size="sm" 
                icon={<Trash2 className="h-3.5 w-3.5" />}
                onClick={async () => {
                  const id = productToDelete.id || (productToDelete as any)._id;
                  await deleteProduct(id);
                  setProductToDelete(null);
                }}
              >
                {lang === 'bn' ? 'হ্যাঁ, ডিলিট করুন' : 'Yes, Delete Permanently'}
              </Button>
            </div>
          }
        >
          <div className="space-y-3 text-xs text-slate-600">
            <p>
              Are you sure you want to delete <strong className="text-slate-900 font-bold">{productToDelete.name}</strong> ({productToDelete.sku})?
            </p>
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs">
              ⚠️ This will remove the item from your inventory and online catalog. This action cannot be undone.
            </div>
          </div>
        </Modal>
      )}

      <BarcodeTagModal
        isOpen={isTagModalOpen}
        onClose={() => {
          setIsTagModalOpen(false);
          setSelectedTagProductId(undefined);
        }}
        products={products}
        settings={settings}
        formatMoney={formatMoney}
        initialProductId={selectedTagProductId}
      />

      <CameraBarcodeScanner
        isOpen={isBarcodeScanOpen}
        onClose={() => setIsBarcodeScanOpen(false)}
        mode="capture"
        onBarcodeCaptured={(code) => handleBarcodeLookup(code, isModalOpen)}
      />
    </div>
  );
};
