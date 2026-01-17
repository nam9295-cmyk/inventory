import { useState } from 'react';
import { collection, addDoc, Timestamp } from 'firebase/firestore';
import { db } from '../firebase';

export default function AddItemModal({ isOpen, onClose, onSuccess }) {
    const [formData, setFormData] = useState({
        productName: '',
        category: '초콜릿',
        quantity: '',
        unit: '개',
        entryDate: new Date().toISOString().split('T')[0],
        expiryDate: '',
        location: '',
    });
    const [loading, setLoading] = useState(false);

    const categories = ['초콜릿', '차(Tea)', '원재료', '포장재'];
    const units = ['개', 'kg', 'box', 'g', '봉', '팩'];

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.productName || !formData.quantity || !formData.expiryDate) {
            alert('필수 항목을 모두 입력해주세요.');
            return;
        }

        setLoading(true);
        try {
            await addDoc(collection(db, 'inventory'), {
                productName: formData.productName,
                category: formData.category,
                quantity: Number(formData.quantity),
                unit: formData.unit,
                entryDate: Timestamp.fromDate(new Date(formData.entryDate)),
                expiryDate: Timestamp.fromDate(new Date(formData.expiryDate)),
                location: formData.location,
                createdAt: Timestamp.now(),
            });

            onSuccess();
            onClose();
            setFormData({
                productName: '',
                category: '초콜릿',
                quantity: '',
                unit: '개',
                entryDate: new Date().toISOString().split('T')[0],
                expiryDate: '',
                location: '',
            });
        } catch (error) {
            console.error('Error adding item:', error);
            alert('저장 중 오류가 발생했습니다.');
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 modal-backdrop"
            onClick={onClose}
        >
            <div
                className="w-full max-w-lg bg-white rounded-t-3xl p-6 pb-8 safe-bottom animate-slideUp max-h-[90vh] overflow-y-auto"
                onClick={e => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-gray-800">재고 추가</h2>
                    <button
                        onClick={onClose}
                        className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-500"
                    >
                        ✕
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Product Name */}
                    <div>
                        <label className="block text-sm font-medium text-gray-600 mb-2">
                            상품명 <span className="text-danger">*</span>
                        </label>
                        <input
                            type="text"
                            name="productName"
                            value={formData.productName}
                            onChange={handleChange}
                            placeholder="예: 아몬드 초코볼"
                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-base"
                        />
                    </div>

                    {/* Category & Unit */}
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-sm font-medium text-gray-600 mb-2">분류</label>
                            <select
                                name="category"
                                value={formData.category}
                                onChange={handleChange}
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none bg-white text-base"
                            >
                                {categories.map(cat => (
                                    <option key={cat} value={cat}>{cat}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-600 mb-2">단위</label>
                            <select
                                name="unit"
                                value={formData.unit}
                                onChange={handleChange}
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none bg-white text-base"
                            >
                                {units.map(u => (
                                    <option key={u} value={u}>{u}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Quantity */}
                    <div>
                        <label className="block text-sm font-medium text-gray-600 mb-2">
                            수량 <span className="text-danger">*</span>
                        </label>
                        <input
                            type="number"
                            name="quantity"
                            value={formData.quantity}
                            onChange={handleChange}
                            placeholder="0"
                            min="0"
                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none text-base"
                        />
                    </div>

                    {/* Entry Date & Expiry Date */}
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-sm font-medium text-gray-600 mb-2">입고일</label>
                            <input
                                type="date"
                                name="entryDate"
                                value={formData.entryDate}
                                onChange={handleChange}
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none text-base"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-600 mb-2">
                                유통기한 <span className="text-danger">*</span>
                            </label>
                            <input
                                type="date"
                                name="expiryDate"
                                value={formData.expiryDate}
                                onChange={handleChange}
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none text-base"
                            />
                        </div>
                    </div>

                    {/* Location */}
                    <div>
                        <label className="block text-sm font-medium text-gray-600 mb-2">재고 위치</label>
                        <input
                            type="text"
                            name="location"
                            value={formData.location}
                            onChange={handleChange}
                            placeholder="예: 창고 A-1"
                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none text-base"
                        />
                    </div>

                    {/* Submit Button */}
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-4 bg-primary text-white font-semibold rounded-xl mt-6 active:bg-primary/90 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors text-base"
                    >
                        {loading ? '저장 중...' : '저장하기'}
                    </button>
                </form>
            </div>
        </div>
    );
}
