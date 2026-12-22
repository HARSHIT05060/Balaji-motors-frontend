'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Eye,
  FileText,
  Image as ImageIcon,
  Layers,
  Palette,
  Plus,
  Save,
  Search,
  Settings,
  Sliders,
  Star,
  Trash2,
  Video
} from 'lucide-react';
import ImageUploader from './ImageUploader';
import StatusBadge from './StatusBadge';
import { adminApi } from '@/services/adminApi';
import { useToast } from '@/context/ToastContext';

const TABS = [
  { id: 'basic', label: 'Basic Info', icon: FileText },
  { id: 'pricing', label: 'Pricing', icon: Settings },
  { id: 'specs', label: 'Specifications', icon: Sliders },
  { id: 'images', label: 'Product Images', icon: ImageIcon },
  { id: 'variants', label: 'Variants & Colours', icon: Palette },
  { id: 'media', label: 'Video & Brochure', icon: Video },
  { id: 'seo', label: 'SEO', icon: Search },
  { id: 'publish', label: 'Publish', icon: Layers }
];

const EMPTY_PRODUCT = {
  name: '',
  slug: '',
  sku: '',
  brand: '',
  category: '',
  productType: 'vehicle',
  shortDescription: '',
  description: '',
  highlights: [],
  pricing: {
    regularPrice: '',
    offerPrice: '',
    startingPrice: '',
    priceLabel: 'Starting Ex-Showroom',
    exShowroomPrice: '',
    onRoadPrice: '',
    emiAmount: '',
    emiDisclaimer: 'Indicative EMI only. Actual finance terms depend on the finance provider.'
  },
  keySpecs: {
    maxSpeed: '',
    rangeKm: '',
    motorPower: '',
    batteryCapacity: '',
    batteryType: '',
    chargingTime: '',
    brakeType: '',
    tyreType: '',
    weight: '',
    loadCapacity: '',
    warranty: '',
    rangeLabel: '',
    motorType: '',
    operatingVoltage: '',
    licenceRequired: ''
  },
  segment: '',
  configurations: [],
  pendingConfirmation: [],
  dataSource: { manufacturer: '', url: '', verifiedOn: null, notes: '' },
  specifications: [],
  batteryChargingInfo: '',
  warrantyInfo: '',
  images: [],
  videos: [],
  brochure: { url: '', publicId: '', filename: '' },
  faqs: [],
  featured: false,
  isNewArrival: false,
  isPopular: false,
  isDemoData: false,
  availability: 'on_request',
  status: 'draft',
  sortOrder: 0,
  seo: { title: '', description: '', keywords: [], canonicalUrl: '', ogImage: '' }
};

export default function ProductForm({ productId = null }) {
  const router = useRouter();
  const toast = useToast();
  const [tab, setTab] = useState('basic');
  const [loading, setLoading] = useState(Boolean(productId));
  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [form, setForm] = useState(EMPTY_PRODUCT);
  const [variants, setVariants] = useState([]);
  const [newVariant, setNewVariant] = useState({
    name: '',
    sku: '',
    colorName: '',
    colorHex: '#123B32',
    regularPrice: '',
    offerPrice: '',
    availability: 'in_stock',
    images: []
  });
  const [addingVariant, setAddingVariant] = useState(false);
  const [highlightInput, setHighlightInput] = useState('');

  useEffect(() => {
    Promise.all([adminApi.categories.list({ limit: 100 }), adminApi.brands.list({ limit: 100 })])
      .then(([cRes, bRes]) => {
        setCategories(cRes.data || []);
        setBrands(bRes.data || []);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!productId) return;
    setLoading(true);
    adminApi.products
      .get(productId)
      .then((res) => {
        const p = res.data;
        setForm({
          ...EMPTY_PRODUCT,
          ...p,
          category: p.category?._id || p.category || '',
          brand: p.brand?._id || p.brand || '',
          pricing: { ...EMPTY_PRODUCT.pricing, ...(p.pricing || {}) },
          keySpecs: { ...EMPTY_PRODUCT.keySpecs, ...(p.keySpecs || {}) },
          seo: { ...EMPTY_PRODUCT.seo, ...(p.seo || {}) },
          brochure: p.brochure || { url: '', publicId: '', filename: '' }
        });
        setVariants(p.variants || []);
      })
      .catch((err) => toast?.error(err.message || 'Could not load product'))
      .finally(() => setLoading(false));
  }, [productId, toast]);

  const cleanPayload = (overrideStatus = null) => {
    const numOrNull = (v) => (v === '' || v === null || v === undefined ? null : Number(v));
    const payload = {
      ...form,
      brand: form.brand || null,
      status: overrideStatus || form.status,
      pricing: {
        ...form.pricing,
        regularPrice: numOrNull(form.pricing.regularPrice),
        offerPrice: numOrNull(form.pricing.offerPrice),
        startingPrice: numOrNull(form.pricing.startingPrice),
        exShowroomPrice: numOrNull(form.pricing.exShowroomPrice),
        onRoadPrice: numOrNull(form.pricing.onRoadPrice),
        emiAmount: numOrNull(form.pricing.emiAmount)
      },
      keySpecs: {
        ...form.keySpecs,
        maxSpeed: numOrNull(form.keySpecs.maxSpeed),
        rangeKm: numOrNull(form.keySpecs.rangeKm)
      },
      configurations: (form.configurations || [])
        .filter((c) => String(c.name || '').trim())
        .map((c, i) => ({ ...c, exShowroomPrice: numOrNull(c.exShowroomPrice), topSpeedKmph: numOrNull(c.topSpeedKmph), sortOrder: i })),
      seo: {
        ...form.seo,
        keywords: Array.isArray(form.seo.keywords)
          ? form.seo.keywords
          : String(form.seo.keywords || '').split(',').map((s) => s.trim()).filter(Boolean)
      }
    };
    delete payload.variants;
    return payload;
  };

  const handleSave = async (overrideStatus = null) => {
    if (!form.name.trim()) {
      setTab('basic');
      return toast?.error('Product name is required');
    }
    if (!form.category) {
      setTab('basic');
      return toast?.error('Please select a category');
    }
    setSaving(true);
    try {
      const payload = cleanPayload(overrideStatus);
      if (productId) {
        const res = await adminApi.products.update(productId, payload);
        setForm((prev) => ({ ...prev, status: res.data.status, slug: res.data.slug, sku: res.data.sku }));
        toast?.success(`Product ${overrideStatus === 'published' ? 'published' : 'saved'}!`);
      } else {
        const res = await adminApi.products.create(payload);
        toast?.success('Product created! You can now add colour variants.');
        router.push(`/admin/products/${res.data._id}`);
      }
    } catch (err) {
      toast?.error(err.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const moveImage = (idx, dir) => {
    const arr = [...form.images];
    const target = idx + dir;
    if (target < 0 || target >= arr.length) return;
    [arr[idx], arr[target]] = [arr[target], arr[idx]];
    setForm({ ...form, images: arr.map((img, i) => ({ ...img, sortOrder: i })) });
  };

  const setFeaturedImage = (idx) => {
    const arr = form.images.map((img, i) => ({
      ...img,
      type: i === idx ? 'main' : img.type === 'main' ? 'gallery' : img.type
    }));
    setForm({ ...form, images: arr });
  };

  const handleCreateVariant = async () => {
    if (!productId) return toast?.error('Please save the product first before creating variants.');
    if (!newVariant.name.trim() || !newVariant.colorName.trim()) {
      return toast?.error('Variant name and colour name are required');
    }
    setAddingVariant(true);
    try {
      const res = await adminApi.variants.create(productId, {
        name: newVariant.name,
        sku: newVariant.sku || undefined,
        color: { name: newVariant.colorName, hex: newVariant.colorHex },
        pricing: {
          regularPrice: newVariant.regularPrice ? Number(newVariant.regularPrice) : null,
          offerPrice: newVariant.offerPrice ? Number(newVariant.offerPrice) : null
        },
        availability: newVariant.availability,
        mainImage: newVariant.images[0] ? { url: newVariant.images[0].url, publicId: newVariant.images[0].publicId || '', alt: newVariant.name } : { url: '' },
        images: newVariant.images.map((img, i) => ({ url: img.url, publicId: img.publicId || '', alt: img.alt || newVariant.name, sortOrder: i })),
        sortOrder: variants.length,
        status: 'active'
      });
      setVariants((prev) => [...prev, res.data]);
      setNewVariant({ name: '', sku: '', colorName: '', colorHex: '#123B32', regularPrice: '', offerPrice: '', availability: 'in_stock', images: [] });
      toast?.success('Colour variant added!');
    } catch (err) {
      toast?.error(err.message || 'Could not add variant');
    } finally {
      setAddingVariant(false);
    }
  };

  const handleAddImageToExistingVariant = async (variant, uploadedFiles) => {
    const newImgs = [...(variant.images || []), ...uploadedFiles.map((f, i) => ({ url: f.url, publicId: f.publicId, alt: variant.name, sortOrder: (variant.images?.length || 0) + i }))];
    try {
      const res = await adminApi.variants.update(variant._id, {
        images: newImgs,
        mainImage: variant.mainImage?.url ? variant.mainImage : { url: newImgs[0].url, publicId: newImgs[0].publicId || '', alt: variant.name }
      });
      setVariants((prev) => prev.map((v) => (v._id === variant._id ? res.data : v)));
      toast?.success(`Added image(s) to ${variant.name}`);
    } catch (err) {
      toast?.error(err.message);
    }
  };

  const handleRemoveVariantImage = async (variant, imgIdx) => {
    const nextImgs = variant.images.filter((_, i) => i !== imgIdx);
    const res = await adminApi.variants.update(variant._id, {
      images: nextImgs,
      mainImage: nextImgs[0] ? { url: nextImgs[0].url, publicId: nextImgs[0].publicId || '', alt: variant.name } : { url: '' }
    });
    setVariants((prev) => prev.map((v) => (v._id === variant._id ? res.data : v)));
  };

  const handleDeleteVariant = async (variantId) => {
    if (!confirm('Delete this colour variant?')) return;
    await adminApi.variants.remove(variantId);
    setVariants((prev) => prev.filter((v) => v._id !== variantId));
    toast?.success('Variant deleted');
  };

  if (loading) return <div className="p-10 text-center text-sm text-[#5C6661]">Loading product editor...</div>;

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/admin/products" className="inline-flex items-center gap-1.5 text-sm text-[#123B32] font-medium hover:underline">
          <ArrowLeft className="w-4 h-4" /> Back to Products
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          {productId && form.slug && (
            <Link href={`/electric-vehicles/${form.slug}`} target="_blank" className="btn-outline-dark !py-2 !px-4 !text-xs">
              <Eye className="w-3.5 h-3.5" /> Preview
            </Link>
          )}
          <button disabled={saving} onClick={() => handleSave('draft')} className="btn-outline-dark !py-2 !px-4 !text-xs">
            Save Draft
          </button>
          <button disabled={saving} onClick={() => handleSave('published')} className="btn-forest !py-2 !px-4 !text-xs">
            <Save className="w-3.5 h-3.5" /> {saving ? 'Saving...' : 'Save & Publish'}
          </button>
        </div>
      </div>

      {/* 8-Tab Navigation */}
      <div className="flex overflow-x-auto gap-1.5 bg-white p-1.5 rounded-2xl border border-[#0B2924]/10">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-label font-semibold whitespace-nowrap transition ${
                active ? 'bg-[#0B2924] text-[#C7F000]' : 'text-[#49544F] hover:bg-[#F5F2E9]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Tab Body */}
      <div className="rounded-[24px] bg-white border border-[#0B2924]/10 p-6 sm:p-8 shadow-sm">
        {/* TAB 1: BASIC INFO */}
        {tab === 'basic' && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="admin-label">Product Name *</label>
                <input className="admin-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Electric Scooter Model Name" />
              </div>
              <div>
                <label className="admin-label">URL Slug (auto if blank)</label>
                <input className="admin-input" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="electric-scooter-model" />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
              <div>
                <label className="admin-label">SKU (auto if blank)</label>
                <input className="admin-input" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} placeholder="BEM-001" />
              </div>
              <div>
                <label className="admin-label">Category *</label>
                <select className="admin-input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                  <option value="">Select category</option>
                  {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="admin-label">Brand</label>
                <select className="admin-input" value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })}>
                  <option value="">No brand</option>
                  {brands.map((b) => <option key={b._id} value={b._id}>{b.name}</option>)}
                </select>
              </div>
              <div>
                <label className="admin-label">Product Type</label>
                <select className="admin-input" value={form.productType} onChange={(e) => setForm({ ...form, productType: e.target.value })}>
                  <option value="vehicle">Vehicle</option>
                  <option value="battery">Battery</option>
                  <option value="accessory">Accessory</option>
                  <option value="service">Service</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>
            <div>
              <label className="admin-label">Short Description</label>
              <textarea rows={2} className="admin-input" value={form.shortDescription} onChange={(e) => setForm({ ...form, shortDescription: e.target.value })} />
            </div>
            <div>
              <label className="admin-label">Full Description</label>
              <textarea rows={5} className="admin-input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
            <div>
              <label className="admin-label">Key Highlights</label>
              <div className="flex gap-2 mb-2">
                <input
                  className="admin-input"
                  value={highlightInput}
                  onChange={(e) => setHighlightInput(e.target.value)}
                  placeholder="Add a short bullet highlight..."
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && highlightInput.trim()) {
                      e.preventDefault();
                      setForm({ ...form, highlights: [...form.highlights, highlightInput.trim()] });
                      setHighlightInput('');
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!highlightInput.trim()) return;
                    setForm({ ...form, highlights: [...form.highlights, highlightInput.trim()] });
                    setHighlightInput('');
                  }}
                  className="btn-forest !px-4 !py-2 !text-xs shrink-0"
                >
                  Add
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {form.highlights.map((h, i) => (
                  <span key={i} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F5F2E9] text-xs">
                    {h}
                    <button type="button" onClick={() => setForm({ ...form, highlights: form.highlights.filter((_, idx) => idx !== i) })}>×</button>
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: PRICING */}
        {tab === 'pricing' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div>
              <label className="admin-label">Regular Price (₹)</label>
              <input type="number" className="admin-input" value={form.pricing.regularPrice ?? ''} onChange={(e) => setForm({ ...form, pricing: { ...form.pricing, regularPrice: e.target.value } })} />
            </div>
            <div>
              <label className="admin-label">Offer Price (₹)</label>
              <input type="number" className="admin-input" value={form.pricing.offerPrice ?? ''} onChange={(e) => setForm({ ...form, pricing: { ...form.pricing, offerPrice: e.target.value } })} />
            </div>
            <div>
              <label className="admin-label">Starting Price (₹)</label>
              <input type="number" className="admin-input" value={form.pricing.startingPrice ?? ''} onChange={(e) => setForm({ ...form, pricing: { ...form.pricing, startingPrice: e.target.value } })} />
            </div>
            <div>
              <label className="admin-label">Price Label</label>
              <input className="admin-input" value={form.pricing.priceLabel} onChange={(e) => setForm({ ...form, pricing: { ...form.pricing, priceLabel: e.target.value } })} />
            </div>
            <div>
              <label className="admin-label">Ex-Showroom Price (₹)</label>
              <input type="number" className="admin-input" value={form.pricing.exShowroomPrice ?? ''} onChange={(e) => setForm({ ...form, pricing: { ...form.pricing, exShowroomPrice: e.target.value } })} />
            </div>
            <div>
              <label className="admin-label">On-Road Price (₹)</label>
              <input type="number" className="admin-input" value={form.pricing.onRoadPrice ?? ''} onChange={(e) => setForm({ ...form, pricing: { ...form.pricing, onRoadPrice: e.target.value } })} />
            </div>
            <div>
              <label className="admin-label">Indicative Monthly EMI (₹)</label>
              <input type="number" className="admin-input" value={form.pricing.emiAmount ?? ''} onChange={(e) => setForm({ ...form, pricing: { ...form.pricing, emiAmount: e.target.value } })} />
            </div>
            <div className="md:col-span-2">
              <label className="admin-label">EMI Disclaimer</label>
              <input className="admin-input" value={form.pricing.emiDisclaimer} onChange={(e) => setForm({ ...form, pricing: { ...form.pricing, emiDisclaimer: e.target.value } })} />
            </div>
          </div>
        )}

        {/* TAB 3: SPECIFICATIONS */}
        {tab === 'specs' && (
          <div className="space-y-8">
            {(form.pendingConfirmation?.length > 0 || form.dataSource?.url) && (
              <div className="rounded-2xl border border-amber-300 bg-amber-50 p-5 text-sm text-amber-950">
                {form.dataSource?.url && (
                  <p className="mb-2">
                    Source: <a href={form.dataSource.url} target="_blank" rel="noopener noreferrer" className="underline">{form.dataSource.manufacturer || form.dataSource.url}</a>
                    {form.dataSource.verifiedOn ? ` · checked ${new Date(form.dataSource.verifiedOn).toLocaleDateString('en-IN')}` : ''}
                  </p>
                )}
                {form.pendingConfirmation?.length > 0 && (
                  <>
                    <p className="font-semibold mb-2">Needs your confirmation before it is published:</p>
                    <ul className="list-disc pl-5 space-y-1.5">
                      {form.pendingConfirmation.map((t, i) => (
                        <li key={i} className="flex items-start justify-between gap-3">
                          <span>{t}</span>
                          <button type="button" className="text-xs underline shrink-0" onClick={() => setForm({ ...form, pendingConfirmation: form.pendingConfirmation.filter((_, j) => j !== i) })}>Mark resolved</button>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                ['rangeKm', 'Range, upper figure (km — used for sorting)', 'number'],
                ['rangeLabel', 'Range as shown (e.g. 60–70 km)', 'text'],
                ['motorType', 'Motor type', 'text'],
                ['operatingVoltage', 'System voltage', 'text'],
                ['licenceRequired', 'Licence / registration note', 'text'],
                ['maxSpeed', 'Max Speed (km/h)', 'number'],
                ['motorPower', 'Motor Power', 'text'],
                ['batteryCapacity', 'Battery Capacity', 'text'],
                ['batteryType', 'Battery type (e.g. Lead-acid / Lithium-ion)', 'text'],
                ['chargingTime', 'Charging Time', 'text'],
                ['brakeType', 'Brake Type', 'text'],
                ['tyreType', 'Tyre Type', 'text'],
                ['weight', 'Weight', 'text'],
                ['loadCapacity', 'Load Capacity', 'text'],
                ['warranty', 'Warranty', 'text']
              ].map(([key, label, type]) => (
                <div key={key}>
                  <label className="admin-label">{label}</label>
                  <input
                    type={type}
                    className="admin-input"
                    value={form.keySpecs[key] ?? ''}
                    onChange={(e) => setForm({ ...form, keySpecs: { ...form.keySpecs, [key]: e.target.value } })}
                  />
                </div>
              ))}
            </div>

            <div className="border-t border-[#0B2924]/10 pt-6">
              <div className="flex items-center justify-between mb-1">
                <h3 className="font-serif-display text-xl">Builds &amp; ex-showroom prices</h3>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, configurations: [...(form.configurations || []), { name: '', batteryType: '', batteryCapacity: '', rangeKm: '', chargingTime: '', topSpeedKmph: form.keySpecs.maxSpeed || '', exShowroomPrice: '' }] })}
                  className="btn-outline-dark !py-1.5 !px-3.5 !text-xs"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Build
                </button>
              </div>
              <p className="text-xs text-[#5C6661] mb-4">Each purchasable build (wheel size / battery). Shown as the build selector, the builds table and in comparisons; the lowest price is used as &ldquo;from&rdquo; when Starting Price is empty.</p>
              <div className="space-y-2.5">
                {(form.configurations || []).map((c, idx) => {
                  const set = (k) => (e) => { const next = [...form.configurations]; next[idx] = { ...c, [k]: e.target.value }; setForm({ ...form, configurations: next }); };
                  return (
                    <div key={c._id || idx} className="grid grid-cols-2 sm:grid-cols-12 gap-2 items-center">
                      <input className="admin-input sm:col-span-3" placeholder="Build name (e.g. Lithium-ion 30 Ah)" value={c.name || ''} onChange={set('name')} />
                      <input className="admin-input sm:col-span-2" placeholder="Battery type" value={c.batteryType || ''} onChange={set('batteryType')} />
                      <input className="admin-input sm:col-span-1" placeholder="Ah" value={c.batteryCapacity || ''} onChange={set('batteryCapacity')} />
                      <input className="admin-input sm:col-span-2" placeholder="Range km (60–70)" value={c.rangeKm || ''} onChange={set('rangeKm')} />
                      <input className="admin-input sm:col-span-1" placeholder="Charge" value={c.chargingTime || ''} onChange={set('chargingTime')} />
                      <input type="number" className="admin-input sm:col-span-2" placeholder="Ex-showroom ₹" value={c.exShowroomPrice ?? ''} onChange={set('exShowroomPrice')} />
                      <button type="button" onClick={() => setForm({ ...form, configurations: form.configurations.filter((_, i) => i !== idx) })} className="p-2 text-red-600 hover:bg-red-50 rounded-xl justify-self-center" aria-label="Remove build">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-[#0B2924]/10 pt-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-serif-display text-xl">Custom Specifications</h3>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, specifications: [...form.specifications, { label: '', value: '', unit: '', group: 'General' }] })}
                  className="btn-outline-dark !py-1.5 !px-3.5 !text-xs"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Row
                </button>
              </div>
              <div className="space-y-2.5">
                {form.specifications.map((s, idx) => (
                  <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                    <input className="admin-input sm:col-span-4" placeholder="Label (e.g. Ground Clearance)" value={s.label} onChange={(e) => {
                      const next = [...form.specifications]; next[idx] = { ...s, label: e.target.value }; setForm({ ...form, specifications: next });
                    }} />
                    <input className="admin-input sm:col-span-4" placeholder="Value" value={s.value} onChange={(e) => {
                      const next = [...form.specifications]; next[idx] = { ...s, value: e.target.value }; setForm({ ...form, specifications: next });
                    }} />
                    <input className="admin-input sm:col-span-3" placeholder="Unit (e.g. mm)" value={s.unit} onChange={(e) => {
                      const next = [...form.specifications]; next[idx] = { ...s, unit: e.target.value }; setForm({ ...form, specifications: next });
                    }} />
                    <button type="button" onClick={() => setForm({ ...form, specifications: form.specifications.filter((_, i) => i !== idx) })} className="p-2 text-red-600 hover:bg-red-50 rounded-xl justify-self-center">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 border-t border-[#0B2924]/10 pt-6">
              <div>
                <label className="admin-label">Battery & Charging Info</label>
                <textarea rows={3} className="admin-input" value={form.batteryChargingInfo} onChange={(e) => setForm({ ...form, batteryChargingInfo: e.target.value })} />
              </div>
              <div>
                <label className="admin-label">Warranty Info</label>
                <textarea rows={3} className="admin-input" value={form.warrantyInfo} onChange={(e) => setForm({ ...form, warrantyInfo: e.target.value })} />
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: PRODUCT IMAGES */}
        {tab === 'images' && (
          <div className="space-y-6">
            <ImageUploader
              multiple
              folder="products"
              label="Upload Product Photos (Multiple supported)"
              onUploaded={(uploaded) => {
                const newImgs = uploaded.map((u, i) => ({
                  url: u.url,
                  publicId: u.publicId,
                  alt: form.name || u.originalName,
                  type: form.images.length === 0 && i === 0 ? 'main' : 'gallery',
                  sortOrder: form.images.length + i
                }));
                setForm({ ...form, images: [...form.images, ...newImgs] });
              }}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {form.images.map((img, idx) => (
                <div key={`${img.url}-${idx}`} className="rounded-2xl border border-[#0B2924]/10 overflow-hidden bg-[#FAF9F5]">
                  <div className="aspect-[4/3] bg-[#0B2924] relative">
                    <img src={img.url} alt={img.alt} className="w-full h-full object-cover" />
                    {img.type === 'main' && (
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-[#C7F000] text-[#0B2924] text-[10px] font-bold">MAIN</span>
                    )}
                  </div>
                  <div className="p-3 space-y-2">
                    <input
                      className="admin-input !py-1.5 !text-xs"
                      placeholder="Alt text"
                      value={img.alt || ''}
                      onChange={(e) => {
                        const next = [...form.images]; next[idx] = { ...img, alt: e.target.value }; setForm({ ...form, images: next });
                      }}
                    />
                    <select
                      className="admin-input !py-1.5 !text-xs"
                      value={img.type || 'gallery'}
                      onChange={(e) => {
                        const next = [...form.images]; next[idx] = { ...img, type: e.target.value }; setForm({ ...form, images: next });
                      }}
                    >
                      {['main', 'front', 'side', 'rear', 'left', 'right', 'detail', 'lifestyle', 'gallery'].map((t) => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                    <div className="flex items-center justify-between pt-1">
                      <div className="flex gap-1">
                        <button type="button" onClick={() => moveImage(idx, -1)} className="p-1.5 rounded-lg bg-white border border-black/10" title="Move left"><ArrowUp className="w-3.5 h-3.5" /></button>
                        <button type="button" onClick={() => moveImage(idx, 1)} className="p-1.5 rounded-lg bg-white border border-black/10" title="Move right"><ArrowDown className="w-3.5 h-3.5" /></button>
                        <button type="button" onClick={() => setFeaturedImage(idx)} className="p-1.5 rounded-lg bg-white border border-black/10 text-amber-600" title="Set as main"><Star className="w-3.5 h-3.5" /></button>
                      </div>
                      <button type="button" onClick={() => setForm({ ...form, images: form.images.filter((_, i) => i !== idx) })} className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: VARIANTS & COLOUR IMAGES */}
        {tab === 'variants' && (
          <div className="space-y-8">
            {!productId ? (
              <div className="rounded-2xl bg-amber-50 border border-amber-200 p-6 text-sm text-amber-900">
                Save this product as a Draft first to start creating colour variants with isolated image galleries.
              </div>
            ) : (
              <>
                <div className="rounded-2xl bg-[#F5F2E9] border border-[#0B2924]/15 p-5 space-y-4">
                  <h3 className="font-serif-display text-2xl text-[#0B2924]">Add New Colour Variant</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div>
                      <label className="admin-label">Variant Name *</label>
                      <input className="admin-input" placeholder="e.g. Emerald Green" value={newVariant.name} onChange={(e) => setNewVariant({ ...newVariant, name: e.target.value })} />
                    </div>
                    <div>
                      <label className="admin-label">Colour Name *</label>
                      <input className="admin-input" placeholder="e.g. Forest Emerald" value={newVariant.colorName} onChange={(e) => setNewVariant({ ...newVariant, colorName: e.target.value })} />
                    </div>
                    <div>
                      <label className="admin-label">Colour HEX</label>
                      <div className="flex gap-2">
                        <input type="color" className="h-10 w-12 rounded-lg border border-black/15 cursor-pointer" value={newVariant.colorHex} onChange={(e) => setNewVariant({ ...newVariant, colorHex: e.target.value })} />
                        <input className="admin-input" value={newVariant.colorHex} onChange={(e) => setNewVariant({ ...newVariant, colorHex: e.target.value })} />
                      </div>
                    </div>
                    <div>
                      <label className="admin-label">Variant SKU</label>
                      <input className="admin-input" placeholder="Auto if blank" value={newVariant.sku} onChange={(e) => setNewVariant({ ...newVariant, sku: e.target.value })} />
                    </div>
                    <div>
                      <label className="admin-label">Regular Price (Optional)</label>
                      <input type="number" className="admin-input" value={newVariant.regularPrice} onChange={(e) => setNewVariant({ ...newVariant, regularPrice: e.target.value })} />
                    </div>
                    <div>
                      <label className="admin-label">Offer Price (Optional)</label>
                      <input type="number" className="admin-input" value={newVariant.offerPrice} onChange={(e) => setNewVariant({ ...newVariant, offerPrice: e.target.value })} />
                    </div>
                    <div>
                      <label className="admin-label">Availability</label>
                      <select className="admin-input" value={newVariant.availability} onChange={(e) => setNewVariant({ ...newVariant, availability: e.target.value })}>
                        <option value="in_stock">In Stock</option>
                        <option value="pre_order">Pre-Order</option>
                        <option value="coming_soon">Coming Soon</option>
                        <option value="out_of_stock">Out of Stock</option>
                      </select>
                    </div>
                  </div>
                  <ImageUploader
                    multiple
                    folder="variants"
                    label="Upload Images ONLY for this Colour Variant"
                    onUploaded={(uploaded) => setNewVariant((prev) => ({ ...prev, images: [...prev.images, ...uploaded] }))}
                  />
                  {newVariant.images.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {newVariant.images.map((im, i) => (
                        <div key={i} className="w-20 h-16 rounded-xl overflow-hidden border border-black/15 relative">
                          <img src={im.url} alt="" className="w-full h-full object-cover" />
                          <button type="button" onClick={() => setNewVariant((prev) => ({ ...prev, images: prev.images.filter((_, idx) => idx !== i) }))} className="absolute top-0.5 right-0.5 bg-black/70 text-white rounded-full w-5 h-5 text-xs">×</button>
                        </div>
                      ))}
                    </div>
                  )}
                  <button disabled={addingVariant} type="button" onClick={handleCreateVariant} className="btn-forest">
                    <Plus className="w-4 h-4" /> {addingVariant ? 'Adding Variant...' : 'Save Colour Variant'}
                  </button>
                </div>

                {/* Existing Variants with Isolated Galleries */}
                <div className="space-y-4">
                  <h3 className="font-serif-display text-2xl text-[#0B2924]">Existing Variants ({variants.length})</h3>
                  {variants.map((v) => (
                    <div key={v._id} className="rounded-2xl border border-[#0B2924]/15 p-5 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span className="w-8 h-8 rounded-full border-2 border-black/15" style={{ backgroundColor: v.color?.hex || '#123B32' }} />
                          <div>
                            <div className="font-semibold text-base text-[#0B2924]">{v.name}</div>
                            <div className="text-xs text-[#5C6661]">SKU: {v.sku} · Colour: {v.color?.name}</div>
                          </div>
                          <StatusBadge status={v.availability} />
                        </div>
                        <button type="button" onClick={() => handleDeleteVariant(v._id)} className="text-xs text-red-600 hover:bg-red-50 px-3 py-1.5 rounded-xl inline-flex items-center gap-1">
                          <Trash2 className="w-3.5 h-3.5" /> Delete Variant
                        </button>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
                        {(v.images || []).map((img, ii) => (
                          <div key={ii} className="rounded-xl overflow-hidden aspect-[4/3] bg-[#0B2924] relative group">
                            <img src={img.url} alt={img.alt || v.name} className="w-full h-full object-cover" />
                            <button
                              type="button"
                              onClick={() => handleRemoveVariantImage(v, ii)}
                              className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-red-600 text-white text-xs opacity-0 group-hover:opacity-100 transition"
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>

                      <ImageUploader
                        multiple
                        folder="variants"
                        label={`Add more images exclusively to "${v.name}"`}
                        onUploaded={(uploaded) => handleAddImageToExistingVariant(v, uploaded)}
                      />
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {/* TAB 6: VIDEO & BROCHURE */}
        {tab === 'media' && (
          <div className="space-y-8">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-serif-display text-2xl">Product Videos</h3>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, videos: [...form.videos, { title: '', url: '', source: 'youtube' }] })}
                  className="btn-outline-dark !py-1.5 !px-3.5 !text-xs"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Video URL
                </button>
              </div>
              {form.videos.map((v, i) => (
                <div key={i} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                  <input className="admin-input sm:col-span-4" placeholder="Video title" value={v.title} onChange={(e) => {
                    const next = [...form.videos]; next[i] = { ...v, title: e.target.value }; setForm({ ...form, videos: next });
                  }} />
                  <input className="admin-input sm:col-span-7" placeholder="YouTube URL or uploaded MP4 URL" value={v.url} onChange={(e) => {
                    const next = [...form.videos]; next[i] = { ...v, url: e.target.value }; setForm({ ...form, videos: next });
                  }} />
                  <button type="button" onClick={() => setForm({ ...form, videos: form.videos.filter((_, idx) => idx !== i) })} className="p-2 text-red-600 justify-self-center">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            <div className="border-t border-[#0B2924]/10 pt-6 space-y-4">
              <h3 className="font-serif-display text-2xl">Product Brochure (PDF)</h3>
              <ImageUploader
                accept="application/pdf"
                folder="brochures"
                label="Upload PDF Brochure"
                onUploaded={(file) => setForm({ ...form, brochure: { url: file.url, publicId: file.publicId, filename: file.originalName } })}
              />
              {form.brochure?.url && (
                <div className="flex items-center justify-between p-4 rounded-xl bg-[#F5F2E9] border border-[#0B2924]/15">
                  <a href={form.brochure.url} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-[#123B32] underline">
                    {form.brochure.filename || 'View Uploaded Brochure PDF'}
                  </a>
                  <button type="button" onClick={() => setForm({ ...form, brochure: { url: '', publicId: '', filename: '' } })} className="text-xs text-red-600">
                    Remove
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 7: SEO */}
        {tab === 'seo' && (
          <div className="space-y-5 max-w-2xl">
            <div>
              <label className="admin-label">SEO Title</label>
              <input className="admin-input" value={form.seo.title || ''} onChange={(e) => setForm({ ...form, seo: { ...form.seo, title: e.target.value } })} />
            </div>
            <div>
              <label className="admin-label">Meta Description</label>
              <textarea rows={3} className="admin-input" value={form.seo.description || ''} onChange={(e) => setForm({ ...form, seo: { ...form.seo, description: e.target.value } })} />
            </div>
            <div>
              <label className="admin-label">Keywords (comma-separated)</label>
              <input
                className="admin-input"
                value={Array.isArray(form.seo.keywords) ? form.seo.keywords.join(', ') : (form.seo.keywords || '')}
                onChange={(e) => setForm({ ...form, seo: { ...form.seo, keywords: e.target.value } })}
              />
            </div>
            <div>
              <label className="admin-label">Canonical URL</label>
              <input className="admin-input" value={form.seo.canonicalUrl || ''} onChange={(e) => setForm({ ...form, seo: { ...form.seo, canonicalUrl: e.target.value } })} />
            </div>
            <div>
              <label className="admin-label">Open Graph Image URL</label>
              <input className="admin-input" value={form.seo.ogImage || ''} onChange={(e) => setForm({ ...form, seo: { ...form.seo, ogImage: e.target.value } })} />
            </div>
          </div>
        )}

        {/* TAB 8: PUBLISH SETTINGS */}
        {tab === 'publish' && (
          <div className="space-y-5 max-w-xl">
            <div>
              <label className="admin-label">Publication Status</label>
              <select className="admin-input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="draft">Draft (Hidden from public)</option>
                <option value="published">Published (Live)</option>
                <option value="archived">Archived</option>
              </select>
            </div>
            <div>
              <label className="admin-label">Availability</label>
              <select className="admin-input" value={form.availability} onChange={(e) => setForm({ ...form, availability: e.target.value })}>
                <option value="in_stock">In Stock</option>
                <option value="pre_order">Pre-Order</option>
                <option value="coming_soon">Coming Soon</option>
                <option value="out_of_stock">Out of Stock</option>
                <option value="on_request">Ask for availability</option>
              </select>
            </div>
            <div>
              <label className="admin-label">Sort Order</label>
              <input type="number" className="admin-input" value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })} />
            </div>
            <div className="space-y-3 pt-2">
              {[
                ['featured', 'Featured Product (shown on Homepage)'],
                ['isNewArrival', 'Mark as New Arrival'],
                ['isPopular', 'Mark as Popular'],
                ['isDemoData', 'Flag as Demo Placeholder Listing']
              ].map(([field, label]) => (
                <label key={field} className="flex items-center gap-3 text-sm cursor-pointer">
                  <input type="checkbox" className="w-4 h-4 accent-[#123B32]" checked={Boolean(form[field])} onChange={(e) => setForm({ ...form, [field]: e.target.checked })} />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
