import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchAdminOffers,
  createOffer,
  updateOffer,
  deleteOffer,
  toggleOfferStatus,
  applyOffersToCatalog
} from '../store/slices/offerSlice';
import { fetchCategories } from '../store/slices/categorySlice';
import { fetchProducts } from '../store/slices/productSlice';
import {
  FiPercent,
  FiPlus,
  FiEdit,
  FiTrash2,
  FiX,
  FiCheckCircle,
  FiClock,
  FiTag,
  FiRefreshCw,
  FiSearch,
  FiLayers,
  FiCalendar,
  FiInfo,
  FiAlertCircle
} from 'react-icons/fi';

const PRESET_BADGES = [
  'SPECIAL OFFER',
  'FESTIVE SALE',
  'LIMITED DEAL',
  'WEEKEND EDIT',
  'CLEARANCE',
  'HOT DEAL',
  'FLASH SALE'
];

const Offers = () => {
  const dispatch = useDispatch();
  const { adminOffers: rawOffers = [], stats = {}, loading } = useSelector((state) => state.offers || {});
  const { items: categoriesData = [] } = useSelector((state) => state.categories || {});
  const { items: productsData = [] } = useSelector((state) => state.products || {});

  const [actionLoading, setActionLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [targetFilter, setTargetFilter] = useState('All');

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [editOfferId, setEditOfferId] = useState(null);

  // Form Fields
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [badgeText, setBadgeText] = useState('SPECIAL OFFER');
  const [discountType, setDiscountType] = useState('percentage');
  const [discountValue, setDiscountValue] = useState('');
  const [minPurchaseAmount, setMinPurchaseAmount] = useState('');
  const [maxDiscountAmount, setMaxDiscountAmount] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [targetType, setTargetType] = useState('all_products');
  const [targetCategories, setTargetCategories] = useState([]);
  const [targetProducts, setTargetProducts] = useState([]);
  const [status, setStatus] = useState('Active');
  const [priority, setPriority] = useState(1);

  // Load offers, categories, and products on mount
  const loadData = useCallback(() => {
    dispatch(fetchAdminOffers());
    dispatch(fetchCategories());
    dispatch(fetchProducts());
  }, [dispatch]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const notifySuccess = (msg) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 4500);
  };

  const notifyError = (msg) => {
    setErrorMsg(msg);
    setTimeout(() => setErrorMsg(''), 5000);
  };

  // Open Modal for Creating
  const handleOpenAdd = () => {
    setEditOfferId(null);
    setTitle('');
    setDescription('');
    setBadgeText('SPECIAL OFFER');
    setDiscountType('percentage');
    setDiscountValue('20');
    setMinPurchaseAmount('999');
    setMaxDiscountAmount('500');
    setStartDate('');
    setEndDate('');
    setTargetType('all_products');
    setTargetCategories([]);
    setTargetProducts([]);
    setStatus('Active');
    setPriority(1);
    setShowModal(true);
  };

  // Open Modal for Editing
  const handleOpenEdit = (offer) => {
    setEditOfferId(offer._id);
    setTitle(offer.title || '');
    setDescription(offer.description || '');
    setBadgeText(offer.badgeText || 'SPECIAL OFFER');
    setDiscountType(offer.discountType || 'percentage');
    setDiscountValue(String(offer.discountValue || ''));
    setMinPurchaseAmount(offer.minPurchaseAmount ? String(offer.minPurchaseAmount) : '');
    setMaxDiscountAmount(offer.maxDiscountAmount ? String(offer.maxDiscountAmount) : '');
    setStartDate(offer.startDate ? new Date(offer.startDate).toISOString().slice(0, 10) : '');
    setEndDate(offer.endDate ? new Date(offer.endDate).toISOString().slice(0, 10) : '');
    setTargetType(offer.targetType || 'all_products');
    setTargetCategories(Array.isArray(offer.targetCategories) ? offer.targetCategories : []);
    setTargetProducts(Array.isArray(offer.targetProducts) ? offer.targetProducts.map(p => p._id || p) : []);
    setStatus(offer.status || 'Active');
    setPriority(offer.priority || 1);
    setShowModal(true);
  };

  // Delete Offer
  const handleDelete = async (id, offerTitle) => {
    if (window.confirm(`Are you sure you want to delete the offer "${offerTitle}"?`)) {
      try {
        setActionLoading(true);
        await dispatch(deleteOffer(id)).unwrap();
        notifySuccess(`Offer "${offerTitle}" deleted successfully.`);
      } catch (err) {
        notifyError(typeof err === 'string' ? err : 'Failed to delete offer.');
      } finally {
        setActionLoading(false);
      }
    }
  };

  // Toggle Status
  const handleToggleStatus = async (id) => {
    try {
      setActionLoading(true);
      const res = await dispatch(toggleOfferStatus(id)).unwrap();
      notifySuccess(`Offer marked as ${res?.status || 'updated'}.`);
    } catch (err) {
      notifyError(typeof err === 'string' ? err : 'Failed to update offer status.');
    } finally {
      setActionLoading(false);
    }
  };

  // Sync to Catalog
  const handleSyncToCatalog = async () => {
    if (window.confirm('This will evaluate all active offers and update current product salePrice/discount values in the database. Proceed?')) {
      try {
        setActionLoading(true);
        const res = await dispatch(applyOffersToCatalog()).unwrap();
        notifySuccess(res?.message || 'Catalog updated with active offer discounts.');
      } catch (err) {
        notifyError(typeof err === 'string' ? err : 'Failed to sync catalog.');
      } finally {
        setActionLoading(false);
      }
    }
  };

  // Submit Add / Edit Form
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      alert('Offer title is required.');
      return;
    }
    const val = Number(discountValue);
    if (isNaN(val) || val <= 0) {
      alert('Valid discount value is required.');
      return;
    }
    if (discountType === 'percentage' && val > 100) {
      alert('Percentage discount cannot exceed 100%.');
      return;
    }

    const payload = {
      title: title.trim(),
      description: description.trim(),
      badgeText: badgeText.trim(),
      discountType,
      discountValue: val,
      minPurchaseAmount: Number(minPurchaseAmount) || 0,
      maxDiscountAmount: Number(maxDiscountAmount) || 0,
      startDate: startDate ? new Date(startDate) : null,
      endDate: endDate ? new Date(endDate) : null,
      targetType,
      targetCategories: targetType === 'category' ? targetCategories : [],
      targetProducts: targetType === 'specific_products' ? targetProducts : [],
      status,
      priority: Number(priority) || 1
    };

    try {
      setActionLoading(true);
      if (editOfferId) {
        await dispatch(updateOffer({ id: editOfferId, data: payload })).unwrap();
        notifySuccess('Offer updated successfully!');
      } else {
        await dispatch(createOffer(payload)).unwrap();
        notifySuccess('Offer created successfully!');
      }
      setShowModal(false);
      dispatch(fetchAdminOffers());
    } catch (err) {
      notifyError(typeof err === 'string' ? err : 'Failed to save offer.');
    } finally {
      setActionLoading(false);
    }
  };

  // Filtered list
  const filteredOffers = useMemo(() => {
    const currentTime = new Date();
    return (rawOffers || []).filter((o) => {
      const matchesSearch =
        o.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        o.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        o.badgeText?.toLowerCase().includes(searchQuery.toLowerCase());

      let matchesStatus = true;
      if (statusFilter === 'Active') matchesStatus = o.status === 'Active' && (!o.endDate || new Date(o.endDate) >= currentTime);
      else if (statusFilter === 'Inactive') matchesStatus = o.status === 'Inactive';
      else if (statusFilter === 'Expired') matchesStatus = o.endDate && new Date(o.endDate) < currentTime;

      let matchesType = true;
      if (typeFilter !== 'All') matchesType = o.discountType === typeFilter;

      let matchesTarget = true;
      if (targetFilter !== 'All') matchesTarget = o.targetType === targetFilter;

      return matchesSearch && matchesStatus && matchesType && matchesTarget;
    });
  }, [rawOffers, searchQuery, statusFilter, typeFilter, targetFilter]);

  // Available category names
  const categoryNames = useMemo(() => {
    return Array.isArray(categoriesData) ? categoriesData.map(c => c.name || c) : [];
  }, [categoriesData]);

  // Live calculation preview using real database product
  const sampleProduct = useMemo(() => {
    return Array.isArray(productsData) && productsData.length > 0
      ? productsData.find(p => p.price > 0) || productsData[0]
      : null;
  }, [productsData]);

  const previewCalculation = useMemo(() => {
    const basePrice = sampleProduct?.price || 1999;
    const val = Number(discountValue) || 0;
    const minP = Number(minPurchaseAmount) || 0;
    const maxD = Number(maxDiscountAmount) || 0;

    if (basePrice < minP) {
      return {
        qualifies: false,
        reason: `Requires minimum ₹${minP.toLocaleString('en-IN')}`,
        finalPrice: basePrice,
        savings: 0,
        sampleName: sampleProduct?.name || 'Catalog Item',
        samplePrice: basePrice
      };
    }

    let disc = 0;
    if (discountType === 'percentage') {
      disc = (basePrice * val) / 100;
      if (maxD > 0 && disc > maxD) disc = maxD;
    } else {
      disc = Math.min(basePrice, val);
    }
    disc = Math.round(disc);

    return {
      qualifies: true,
      savings: disc,
      finalPrice: Math.max(0, basePrice - disc),
      percent: Math.round((disc / basePrice) * 100),
      sampleName: sampleProduct?.name || 'Catalog Item',
      samplePrice: basePrice
    };
  }, [sampleProduct, discountType, discountValue, minPurchaseAmount, maxDiscountAmount]);

  return (
    <div className="space-y-8 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl text-gray-900 font-bold tracking-tight">Product Offers & Discounts</h1>
          <p className="text-xs text-gray-500 mt-1 font-medium">
            Configure automated promotional rules, discount caps, minimum order limits, and category-level offers
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={loadData}
            disabled={loading || actionLoading}
            className="flex items-center gap-1.5 px-3.5 py-2 border border-[#EAE3DC] bg-white text-gray-700 rounded-lg text-xs font-semibold hover:bg-gray-50 transition-colors shadow-2xs disabled:opacity-50 cursor-pointer"
            title="Refresh offers from backend"
          >
            <FiRefreshCw size={13} className={loading ? 'animate-spin' : ''} /> Refresh
          </button>
          <button
            onClick={handleSyncToCatalog}
            disabled={actionLoading}
            className="flex items-center gap-1.5 px-3.5 py-2 border border-[#B07E5D]/30 bg-[#FAF4EE] text-[#8C6239] rounded-lg text-xs font-semibold hover:bg-[#F3E8DF] transition-colors shadow-2xs disabled:opacity-50 cursor-pointer"
            title="Batch apply active offers to catalog database"
          >
            <FiLayers size={13} /> Sync to Catalog
          </button>
          <button
            onClick={handleOpenAdd}
            className="flex items-center gap-1.5 px-4 py-2 bg-[#B07E5D] text-white rounded-lg text-xs font-semibold hover:bg-[#976849] transition-colors shadow-xs cursor-pointer"
          >
            <FiPlus size={14} /> Create New Offer
          </button>
        </div>
      </div>

      {/* Alerts */}
      {successMsg && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold rounded-xl flex items-center gap-2 animate-fade-in">
          <FiCheckCircle size={15} /> {successMsg}
        </div>
      )}
      {errorMsg && (
        <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold rounded-xl flex items-center gap-2 animate-fade-in">
          <FiAlertCircle size={15} /> {errorMsg}
        </div>
      )}

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-[#EAE3DC] flex items-center justify-between shadow-2xs">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400">Total Offers</p>
            <h3 className="text-xl font-bold text-gray-900 mt-1">{stats.total || rawOffers.length}</h3>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#FAF4EE] flex items-center justify-center text-[#8C6239]">
            <FiPercent size={18} />
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-[#EAE3DC] flex items-center justify-between shadow-2xs">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-600">Active (Live)</p>
            <h3 className="text-xl font-bold text-emerald-700 mt-1">{stats.active || 0}</h3>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600">
            <FiCheckCircle size={18} />
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-[#EAE3DC] flex items-center justify-between shadow-2xs">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-amber-600">Expired Deals</p>
            <h3 className="text-xl font-bold text-amber-700 mt-1">{stats.expired || 0}</h3>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600">
            <FiClock size={18} />
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-[#EAE3DC] flex items-center justify-between shadow-2xs">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-blue-600">Type Split</p>
            <h3 className="text-xs font-bold text-gray-700 mt-1.5">
              {stats.percentage || 0} % Off &bull; {stats.fixed || 0} Flat
            </h3>
          </div>
          <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
            <FiTag size={18} />
          </div>
        </div>
      </div>

      {/* Offers Table Container */}
      <div className="bg-white rounded-2xl border border-[#EAE3DC] overflow-hidden shadow-2xs">
        {/* Table Toolbar */}
        <div className="p-4 border-b border-[#F5ECE5] flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-gray-50/40">
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-gray-700">
              Configured Offers & Discounts ({filteredOffers.length})
            </h2>
            <p className="text-[11px] text-gray-400 mt-0.5">
              Discounts are automatically calculated and applied on the user storefront in real-time
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Search Input */}
            <div className="relative">
              <FiSearch size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search deals..."
                className="pl-8 pr-3 py-1.5 border border-[#EAE3DC] rounded-lg text-xs outline-none focus:border-[#B07E5D] bg-white w-36 sm:w-44"
              />
            </div>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-2.5 py-1.5 border border-[#EAE3DC] rounded-lg text-xs outline-none focus:border-[#B07E5D] bg-white text-gray-700"
              aria-label="Filter by status"
            >
              <option value="All">All Status</option>
              <option value="Active">Active Only</option>
              <option value="Inactive">Inactive</option>
              <option value="Expired">Expired</option>
            </select>

            {/* Type Filter */}
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-2.5 py-1.5 border border-[#EAE3DC] rounded-lg text-xs outline-none focus:border-[#B07E5D] bg-white text-gray-700"
              aria-label="Filter by discount type"
            >
              <option value="All">All Types</option>
              <option value="percentage">Percentage (%)</option>
              <option value="fixed">Fixed (₹)</option>
            </select>

            {/* Scope Filter */}
            <select
              value={targetFilter}
              onChange={(e) => setTargetFilter(e.target.value)}
              className="px-2.5 py-1.5 border border-[#EAE3DC] rounded-lg text-xs outline-none focus:border-[#B07E5D] bg-white text-gray-700"
              aria-label="Filter by target scope"
            >
              <option value="All">All Targets</option>
              <option value="all_products">Storewide</option>
              <option value="category">Category-level</option>
              <option value="specific_products">Specific Products</option>
            </select>
          </div>
        </div>

        {/* Table List */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#F5ECE5] bg-gray-50/75 text-gray-400 font-semibold uppercase tracking-wider text-[10px]">
                <th className="px-5 py-3.5">Offer / Campaign</th>
                <th className="px-5 py-3.5">Discount Rate</th>
                <th className="px-5 py-3.5">Min / Max Limits</th>
                <th className="px-5 py-3.5">Target Scope</th>
                <th className="px-5 py-3.5">Validity Dates</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F5ECE5]">
              {filteredOffers.length > 0 ? (
                filteredOffers.map((offer) => {
                  const now = new Date();
                  const isExpired = offer.endDate && new Date(offer.endDate) < now;
                  const isScheduled = offer.startDate && new Date(offer.startDate) > now;

                  return (
                    <tr key={offer._id} className="hover:bg-gray-50/50 transition-colors">
                      {/* Title & Badge */}
                      <td className="px-5 py-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-gray-900 text-xs">{offer.title}</span>
                            <span className="text-[9px] font-bold uppercase tracking-wider bg-rose-50 text-rose-700 border border-rose-200 px-2 py-0.5 rounded-xs">
                              {offer.badgeText || 'OFFER'}
                            </span>
                          </div>
                          {offer.description && (
                            <p className="text-[11px] text-gray-400 line-clamp-1">{offer.description}</p>
                          )}
                        </div>
                      </td>

                      {/* Discount Rate */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-1.5">
                          <span className="px-2.5 py-1 rounded-md bg-[#FAF4EE] text-[#8C6239] font-bold text-xs border border-[#EAE3DC]">
                            {offer.discountType === 'percentage' ? `${offer.discountValue}% OFF` : `₹${offer.discountValue} FLAT`}
                          </span>
                        </div>
                      </td>

                      {/* Limits */}
                      <td className="px-5 py-4">
                        <div className="space-y-0.5 text-[11px]">
                          <p className="text-gray-700 font-medium">
                            Min: {offer.minPurchaseAmount > 0 ? `₹${offer.minPurchaseAmount.toLocaleString('en-IN')}` : 'None'}
                          </p>
                          <p className="text-gray-400">
                            Max Cap: {offer.maxDiscountAmount > 0 ? `₹${offer.maxDiscountAmount.toLocaleString('en-IN')}` : 'Unlimited'}
                          </p>
                        </div>
                      </td>

                      {/* Target Scope */}
                      <td className="px-5 py-4">
                        {offer.targetType === 'all_products' && (
                          <span className="text-[11px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded font-medium border border-emerald-100">
                            Storewide (All)
                          </span>
                        )}
                        {offer.targetType === 'category' && (
                          <div className="flex flex-wrap gap-1 max-w-xs">
                            {(offer.targetCategories || []).map((cat, idx) => (
                              <span key={idx} className="text-[10px] bg-gray-100 text-gray-700 px-1.5 py-0.5 rounded border border-gray-200">
                                {cat}
                              </span>
                            ))}
                          </div>
                        )}
                        {offer.targetType === 'specific_products' && (
                          <span className="text-[11px] text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded font-medium border border-indigo-100">
                            {offer.targetProducts?.length || 0} Products
                          </span>
                        )}
                      </td>

                      {/* Validity */}
                      <td className="px-5 py-4">
                        <div className="space-y-0.5 text-[11px]">
                          {offer.endDate ? (
                            <p className={isExpired ? 'text-rose-600 font-medium' : isScheduled ? 'text-amber-600' : 'text-gray-700'}>
                              {isExpired ? 'Expired: ' : 'Until: '}
                              {new Date(offer.endDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                            </p>
                          ) : (
                            <p className="text-gray-400">No Expiry (Perpetual)</p>
                          )}
                          {offer.startDate && (
                            <p className="text-[10px] text-gray-400">
                              From: {new Date(offer.startDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                            </p>
                          )}
                        </div>
                      </td>

                      {/* Status */}
                      <td className="px-5 py-4">
                        <button
                          onClick={() => handleToggleStatus(offer._id)}
                          disabled={actionLoading}
                          className={`px-3 py-1 text-[10px] font-bold rounded-full transition-all cursor-pointer ${
                            offer.status === 'Active' && !isExpired
                              ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200'
                              : isExpired
                              ? 'bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200'
                              : 'bg-rose-50 text-rose-600 hover:bg-rose-100 border border-rose-200'
                          }`}
                          title="Click to toggle Active/Inactive"
                        >
                          {isExpired ? 'Expired' : offer.status}
                        </button>
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-4 text-right">
                        <div className="flex justify-end gap-1.5 text-gray-400">
                          <button
                            onClick={() => handleOpenEdit(offer)}
                            className="p-1.5 hover:text-[#8C6239] hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
                            title="Edit Offer"
                          >
                            <FiEdit size={14} />
                          </button>
                          <button
                            onClick={() => handleDelete(offer._id, offer.title)}
                            className="p-1.5 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                            title="Delete Offer"
                          >
                            <FiTrash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="7" className="p-8 text-center text-gray-400">
                    {searchQuery ? 'No offers matching search filter.' : 'No promotional offers configured yet. Click "Create New Offer" to add one.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Offer Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity" onClick={() => setShowModal(false)} />
          <div className="relative bg-white rounded-2xl border border-[#EAE3DC] w-full max-w-3xl shadow-2xl p-6 overflow-hidden my-8 animate-scale-up text-xs max-h-[90vh] overflow-y-auto custom-scrollbar">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-[#F5ECE5] pb-3 mb-5">
              <div>
                <h3 className="text-sm font-bold text-gray-900">
                  {editOfferId ? 'Edit Promotional Offer' : 'Create New Promotional Offer'}
                </h3>
                <p className="text-[11px] text-gray-400">Set discount rules, minimum limits, caps, and target categories</p>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="p-1.5 text-gray-400 hover:text-gray-900 rounded-lg hover:bg-gray-100 cursor-pointer"
              >
                <FiX size={16} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Row 1: Title & Badge */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="font-semibold text-gray-700">Offer Title / Campaign Name *</label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Summer Festival 20% Off"
                    className="p-2.5 border border-[#EAE3DC] bg-gray-50 rounded-xl outline-none focus:bg-white focus:border-[#B07E5D] text-gray-900"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="font-semibold text-gray-700">Display Badge Tag</label>
                  <input
                    type="text"
                    value={badgeText}
                    onChange={(e) => setBadgeText(e.target.value)}
                    placeholder="e.g. 20% OFF or FESTIVE SALE"
                    className="p-2.5 border border-[#EAE3DC] bg-gray-50 rounded-xl outline-none focus:bg-white focus:border-[#B07E5D] text-gray-900"
                  />
                  <div className="flex flex-wrap gap-1 pt-0.5">
                    {PRESET_BADGES.map((b, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setBadgeText(b)}
                        className="text-[9px] px-1.5 py-0.5 bg-gray-100 text-gray-600 rounded hover:bg-[#FAF4EE] hover:text-[#8C6239] transition-colors"
                      >
                        {b}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Description */}
              <div className="flex flex-col gap-1.5">
                <label className="font-semibold text-gray-700">Offer Description / Subtext</label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g. Applicable on all dresses above ₹999. Limited period only."
                  className="p-2.5 border border-[#EAE3DC] bg-gray-50 rounded-xl outline-none focus:bg-white focus:border-[#B07E5D] text-gray-900"
                />
              </div>

              {/* Row 2: Discount Type & Value */}
              <div className="p-3.5 bg-gray-50/75 rounded-xl border border-[#F5ECE5] space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="font-semibold text-gray-700">Discount Type *</label>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setDiscountType('percentage')}
                        className={`flex-1 py-2 rounded-lg font-bold text-xs border transition-all cursor-pointer ${
                          discountType === 'percentage'
                            ? 'bg-[#B07E5D] text-white border-[#B07E5D] shadow-xs'
                            : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                        }`}
                      >
                        Percentage (%)
                      </button>
                      <button
                        type="button"
                        onClick={() => setDiscountType('fixed')}
                        className={`flex-1 py-2 rounded-lg font-bold text-xs border transition-all cursor-pointer ${
                          discountType === 'fixed'
                            ? 'bg-[#B07E5D] text-white border-[#B07E5D] shadow-xs'
                            : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                        }`}
                      >
                        Fixed Amount (₹)
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="font-semibold text-gray-700">
                      Discount Value * {discountType === 'percentage' ? '(%)' : '(₹)'}
                    </label>
                    <input
                      type="number"
                      required
                      min="1"
                      max={discountType === 'percentage' ? '100' : undefined}
                      value={discountValue}
                      onChange={(e) => setDiscountValue(e.target.value)}
                      placeholder={discountType === 'percentage' ? 'e.g. 20' : 'e.g. 300'}
                      className="p-2.5 border border-[#EAE3DC] bg-white rounded-xl outline-none focus:border-[#B07E5D] text-gray-900 font-bold"
                    />
                  </div>
                </div>

                {/* Row 3: Minimum Purchase & Max Discount Cap */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-gray-700 flex items-center gap-1">
                      Minimum Product Price / Order (₹)
                      <span className="text-gray-400 font-normal">(0 = no minimum)</span>
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={minPurchaseAmount}
                      onChange={(e) => setMinPurchaseAmount(e.target.value)}
                      placeholder="e.g. 999"
                      className="p-2 border border-[#EAE3DC] bg-white rounded-lg outline-none text-gray-900"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-gray-700 flex items-center gap-1">
                      Maximum Discount Cap (₹)
                      <span className="text-gray-400 font-normal">(0 = no cap)</span>
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={maxDiscountAmount}
                      onChange={(e) => setMaxDiscountAmount(e.target.value)}
                      placeholder="e.g. 500"
                      className="p-2 border border-[#EAE3DC] bg-white rounded-lg outline-none text-gray-900"
                    />
                  </div>
                </div>
              </div>

              {/* Row 4: Validity Dates */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="font-semibold text-gray-700 flex items-center gap-1">
                    <FiCalendar size={13} /> Start Date (Valid From)
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="p-2.5 border border-[#EAE3DC] bg-gray-50 rounded-xl outline-none focus:bg-white focus:border-[#B07E5D] text-gray-900"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-semibold text-gray-700 flex items-center gap-1">
                    <FiCalendar size={13} /> Expiry Date (Valid Until)
                  </label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="p-2.5 border border-[#EAE3DC] bg-gray-50 rounded-xl outline-none focus:bg-white focus:border-[#B07E5D] text-gray-900"
                  />
                </div>
              </div>

              {/* Target Scope */}
              <div className="flex flex-col gap-2 p-3.5 bg-gray-50/75 rounded-xl border border-[#F5ECE5]">
                <label className="font-semibold text-gray-700">Target Product Scope *</label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setTargetType('all_products')}
                    className={`p-2 rounded-lg text-xs font-semibold border transition-all ${
                      targetType === 'all_products'
                        ? 'bg-[#B07E5D] text-white border-[#B07E5D]'
                        : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    Storewide (All)
                  </button>
                  <button
                    type="button"
                    onClick={() => setTargetType('category')}
                    className={`p-2 rounded-lg text-xs font-semibold border transition-all ${
                      targetType === 'category'
                        ? 'bg-[#B07E5D] text-white border-[#B07E5D]'
                        : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    Category-level
                  </button>
                  <button
                    type="button"
                    onClick={() => setTargetType('specific_products')}
                    className={`p-2 rounded-lg text-xs font-semibold border transition-all ${
                      targetType === 'specific_products'
                        ? 'bg-[#B07E5D] text-white border-[#B07E5D]'
                        : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    Specific Items
                  </button>
                </div>

                {/* Categories Multiselect */}
                {targetType === 'category' && (
                  <div className="mt-2 space-y-1">
                    <p className="text-[11px] text-gray-500 font-medium">Select categories to target:</p>
                    <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto p-2 bg-white rounded-lg border border-[#EAE3DC]">
                      {categoryNames.map((cat, i) => {
                        const isSelected = targetCategories.includes(cat);
                        return (
                          <button
                            key={i}
                            type="button"
                            onClick={() => {
                              setTargetCategories((prev) =>
                                isSelected ? prev.filter((c) => c !== cat) : [...prev, cat]
                              );
                            }}
                            className={`text-[10px] px-2.5 py-1 rounded-md border font-medium transition-all ${
                              isSelected
                                ? 'bg-[#FAF4EE] text-[#8C6239] border-[#8C6239]'
                                : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
                            }`}
                          >
                            {cat} {isSelected ? '✓' : '+'}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Specific Products Multiselect */}
                {targetType === 'specific_products' && (
                  <div className="mt-2 space-y-1">
                    <p className="text-[11px] text-gray-500 font-medium">Select items to target:</p>
                    <div className="max-h-36 overflow-y-auto p-2 bg-white rounded-lg border border-[#EAE3DC] space-y-1">
                      {productsData.map((prod) => {
                        const prodId = prod._id || prod.id;
                        const isSelected = targetProducts.includes(prodId);
                        return (
                          <label
                            key={prodId}
                            className="flex items-center justify-between p-1.5 hover:bg-gray-50 rounded cursor-pointer text-[11px]"
                          >
                            <span className="truncate max-w-sm">{prod.name} (₹{prod.price})</span>
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={(e) => {
                                setTargetProducts((prev) =>
                                  e.target.checked ? [...prev, prodId] : prev.filter((id) => id !== prodId)
                                );
                              }}
                              className="accent-[#B07E5D]"
                            />
                          </label>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Row 5: Status & Priority */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="font-semibold text-gray-700">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="p-2.5 border border-[#EAE3DC] bg-gray-50 rounded-xl outline-none focus:bg-white text-gray-900"
                  >
                    <option value="Active">Active (Publish Deal)</option>
                    <option value="Inactive">Inactive (Draft / Pause)</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="font-semibold text-gray-700">Evaluation Priority</label>
                  <input
                    type="number"
                    min="1"
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="p-2.5 border border-[#EAE3DC] bg-gray-50 rounded-xl outline-none focus:bg-white text-gray-900"
                  />
                </div>
              </div>

              {/* Live Preview Card */}
              <div className="p-3.5 bg-gradient-to-br from-[#FAF4EE] to-[#F3E8DF] rounded-xl border border-[#EAE3DC] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#8C6239] flex items-center gap-1">
                    <FiInfo size={12} /> Live Shopper Preview
                  </span>
                  <span className="text-[10px] text-gray-500 truncate max-w-[200px]">
                    {previewCalculation.sampleName}: ₹{previewCalculation.samplePrice?.toLocaleString('en-IN')}
                  </span>
                </div>

                <div className="flex items-center justify-between bg-white p-3 rounded-lg border border-[#EAE3DC]">
                  <div>
                    <span className="text-[9px] font-bold uppercase tracking-wider bg-rose-50 text-rose-700 border border-rose-200 px-2 py-0.5 rounded">
                      {badgeText || 'OFFER'}
                    </span>
                    <h4 className="font-bold text-gray-900 text-xs mt-1">{title || 'Offer Headline'}</h4>
                    <p className="text-[10px] text-gray-400 mt-0.5">
                      {discountType === 'percentage' ? `${discountValue || 0}% OFF` : `₹${discountValue || 0} FLAT OFF`}
                      {maxDiscountAmount > 0 && ` (Max ₹${maxDiscountAmount})`}
                      {minPurchaseAmount > 0 && ` on items above ₹${minPurchaseAmount}`}
                    </p>
                  </div>

                  <div className="text-right">
                    {previewCalculation.qualifies ? (
                      <div>
                        <span className="text-sm font-bold text-gray-950">₹{previewCalculation.finalPrice.toLocaleString('en-IN')}</span>
                        <span className="text-[11px] text-gray-400 line-through block">₹2,499</span>
                        <span className="text-[10px] font-bold text-emerald-600 block">Save ₹{previewCalculation.savings}</span>
                      </div>
                    ) : (
                      <span className="text-[10px] text-amber-700 italic">{previewCalculation.reason}</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="flex justify-end gap-3 pt-3 border-t border-[#F5ECE5]">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-5 py-2 bg-[#B07E5D] text-white rounded-lg font-semibold hover:bg-[#976849] transition-colors shadow-xs cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
                >
                  {editOfferId ? 'Update Offer' : 'Publish Offer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Offers;
