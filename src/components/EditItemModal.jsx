import { useState, useEffect } from 'react';
import { doc, updateDoc, deleteDoc, Timestamp } from 'firebase/firestore';
import { db } from '../firebase';

export default function EditItemModal({ isOpen, onClose, onSuccess, item }) {
    const [formData, setFormData] = useState({
        productName: '',
        category: '초콜릿',
        quantity: 0,
        unit: '개',
        entryDate: '',
        expiryDate: '',
        location: '',
    });
    const [loading, setLoading] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

    const categories = ['초콜릿', '차(Tea)', '원재료', '포장재'];
    const units = ['개', 'kg', 'box', 'g', '봉', '팩'];

    useEffect(() => {
        if (item) {
            const formatDateForInput = (date) => {
                if (!date) return '';
                const d = date?.toDate ? date.toDate() : new Date(date);
                return d.toISOString().split('T')[0];
            };

            setFormData({
                productName: item.productName || '',
                category: item.category || '초콜릿',
                quantity: item.quantity || 0,
                unit: item.unit || '개',
                entryDate: formatDateForInput(item.entryDate),
                expiryDate: formatDateForInput(item.expiryDate),
                location: item.location || '',
            });
        }
    }, [item]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleQuantityChange = (delta) => {
        setFormData(prev => ({
            ...prev,
            quantity: Math.max(0, Number(prev.quantity) + delta)
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!item?.id) return;

        setLoading(true);
        try {
            await updateDoc(doc(db, 'inventory', item.id), {
                productName: formData.productName,
                category: formData.category,
                quantity: Number(formData.quantity),
                unit: formData.unit,
                entryDate: Timestamp.fromDate(new Date(formData.entryDate)),
                expiryDate: Timestamp.fromDate(new Date(formData.expiryDate)),
                location: formData.location,
            });

            onSuccess();
            onClose();
        } catch (error) {
            console.error('Error updating item:', error);
            alert('수정 중 오류가 발생했습니다.');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        if (!item?.id) return;

        setLoading(true);
        try {
            await deleteDoc(doc(db, 'inventory', item.id));
            onSuccess();
            onClose();
        } catch (error) {
            console.error('Error deleting item:', error);
            alert('삭제 중 오류가 발생했습니다.');
        } finally {
            setLoading(false);
            setShowDeleteConfirm(false);
        }
    };

    if (!isOpen || !item) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 modal-backdrop px-4"
            onClick={onClose}
        >
            <div
                className="w-full max-w-lg bg-white rounded-2xl p-6 animate-slideUp max-h-[85vh] overflow-y-auto"
                onClick={e => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-gray-800">재고 수정</h2>
                    <button
                        onClick={onClose}
                        className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-500"
                    >
                        ✕
                    </button>
                </div>

                {/* Quick Quantity Adjust */}
                <div className="bg-gray-50 rounded-2xl p-5 mb-6">
                    <p className="text-sm text-gray-500 text-center mb-3">현재 수량</p>
                    <div className="flex items-center justify-center gap-4">
                        <button
                            type="button"
                            onClick={() => handleQuantityChange(-1)}
                            className="w-12 h-12 rounded-full bg-white border border-gray-200 text-xl font-bold text-gray-600 active:bg-gray-100"
                        >
                            −
                        </button>
                        <div className="text-center min-w-[80px]">
                            <span className="text-4xl font-bold text-primary">{formData.quantity}</span>
                            <span className="text-lg text-gray-400 ml-1">{formData.unit}</span>
                        </div>
                        <button
                            type="button"
                            onClick={() => handleQuantityChange(1)}
                            className="w-12 h-12 rounded-full bg-white border border-gray-200 text-xl font-bold text-gray-600 active:bg-gray-100"
                        >
                            +
                        </button>
                    </div>
                    <div className="flex justify-center gap-2 mt-3">
                        {[-10, -5, 5, 10].map(delta => (
                            <button
                                key={delta}
                                type="button"
                                onClick={() => handleQuantityChange(delta)}
                                className={`px-3 py-1 rounded-full text-sm font-medium ${delta < 0
                                    ? 'bg-red-100 text-red-600'
                                    : 'bg-blue-100 text-blue-600'
                                    }`}
                            >
                                {delta > 0 ? '+' : ''}{delta}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Product Name */}
                    <div>
                        <label className="block text-sm font-medium text-gray-600 mb-2">상품명</label>
                        <input
                            type="text"
                            name="productName"
                            value={formData.productName}
                            onChange={handleChange}
                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none text-base"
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
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-primary outline-none bg-white text-base"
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
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-primary outline-none bg-white text-base"
                            >
                                {units.map(u => (
                                    <option key={u} value={u}>{u}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Dates */}
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-sm font-medium text-gray-600 mb-2">입고일</label>
                            <input
                                type="date"
                                name="entryDate"
                                value={formData.entryDate}
                                onChange={handleChange}
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-primary outline-none text-base"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-600 mb-2">유통기한</label>
                            <input
                                type="date"
                                name="expiryDate"
                                value={formData.expiryDate}
                                onChange={handleChange}
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-primary outline-none text-base"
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
                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-primary outline-none text-base"
                        />
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-3 mt-6">
                        <button
                            type="button"
                            onClick={() => setShowDeleteConfirm(true)}
                            disabled={loading}
                            className="flex-1 py-4 bg-red-50 text-danger font-semibold rounded-xl active:bg-red-100 disabled:opacity-50 transition-colors text-base"
                        >
                            폐기
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex-[2] py-4 bg-primary text-white font-semibold rounded-xl active:bg-primary/90 disabled:bg-gray-300 transition-colors text-base"
                        >
                            {loading ? '저장 중...' : '저장하기'}
                        </button>
                    </div>
                </form>

                {/* Delete Confirmation */}
                {showDeleteConfirm && (
                    <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/50">
                        <div className="bg-white rounded-2xl p-6 mx-4 max-w-sm w-full animate-slideUp">
                            <h3 className="text-lg font-bold text-gray-800 mb-2">재고 폐기</h3>
                            <p className="text-gray-600 mb-6">
                                <strong>{item.productName}</strong>을(를) 정말 폐기하시겠습니까?<br />
                                이 작업은 되돌릴 수 없습니다.
                            </p>
                            <div className="flex gap-3">
                                <button
                                    onClick={() => setShowDeleteConfirm(false)}
                                    className="flex-1 py-3 bg-gray-100 text-gray-700 font-semibold rounded-xl"
                                >
                                    취소
                                </button>
                                <button
                                    onClick={handleDelete}
                                    disabled={loading}
                                    className="flex-1 py-3 bg-danger text-white font-semibold rounded-xl"
                                >
                                    {loading ? '삭제 중...' : '폐기하기'}
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
