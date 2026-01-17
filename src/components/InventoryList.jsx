import { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { db } from '../firebase';
import InventoryCard from './InventoryCard';
import AddItemModal from './AddItemModal';
import EditItemModal from './EditItemModal';

export default function InventoryList({ onLogout }) {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('전체');
    const [showAddModal, setShowAddModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [selectedItem, setSelectedItem] = useState(null);

    const categories = ['전체', '초콜릿', '차(Tea)', '원재료', '포장재'];

    useEffect(() => {
        const q = query(collection(db, 'inventory'), orderBy('expiryDate', 'asc'));

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const inventoryData = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
            setItems(inventoryData);
            setLoading(false);
        }, (error) => {
            console.error('Error fetching inventory:', error);
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const filteredItems = items.filter(item =>
        filter === '전체' ? true : item.category === filter
    );

    const getExpiringCount = () => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return items.filter(item => {
            const expiryDate = item.expiryDate?.toDate ? item.expiryDate.toDate() : new Date(item.expiryDate);
            const diffDays = Math.ceil((expiryDate - today) / (1000 * 60 * 60 * 24));
            return diffDays <= 14 && diffDays >= 0;
        }).length;
    };

    const handleItemClick = (item) => {
        setSelectedItem(item);
        setShowEditModal(true);
    };

    const handleRefresh = () => {
        // Data auto-refreshes via onSnapshot
    };

    return (
        <div className="min-h-screen bg-gray-50 pb-24">
            {/* Header */}
            <header className="sticky top-0 bg-white/80 backdrop-blur-lg border-b border-gray-100 z-40">
                <div className="px-4 py-4">
                    <div className="flex items-center justify-between mb-3">
                        <div>
                            <h1 className="text-xl font-bold text-gray-800">🍫 베리굿초콜릿</h1>
                            <p className="text-sm text-gray-500">재고관리</p>
                        </div>
                        <button
                            onClick={onLogout}
                            className="text-sm text-gray-400 px-3 py-2 rounded-lg hover:bg-gray-100"
                        >
                            로그아웃
                        </button>
                    </div>

                    {/* Stats */}
                    <div className="flex gap-3 mb-3">
                        <div className="flex-1 bg-primary/5 rounded-xl p-3">
                            <p className="text-xs text-gray-500">총 재고</p>
                            <p className="text-2xl font-bold text-primary">{items.length}</p>
                        </div>
                        <div className="flex-1 bg-danger/5 rounded-xl p-3">
                            <p className="text-xs text-gray-500">유통기한 임박</p>
                            <p className="text-2xl font-bold text-danger">{getExpiringCount()}</p>
                        </div>
                    </div>

                    {/* Category Filter */}
                    <div className="flex gap-2 overflow-x-auto pb-1 -mx-4 px-4 scrollbar-hide">
                        {categories.map(cat => (
                            <button
                                key={cat}
                                onClick={() => setFilter(cat)}
                                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${filter === cat
                                        ? 'bg-gray-800 text-white'
                                        : 'bg-gray-100 text-gray-600'
                                    }`}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>
                </div>
            </header>

            {/* Content */}
            <main className="px-4 pt-4">
                {loading ? (
                    <div className="flex items-center justify-center py-20">
                        <div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin" />
                    </div>
                ) : filteredItems.length === 0 ? (
                    <div className="text-center py-20">
                        <div className="text-5xl mb-4">📦</div>
                        <p className="text-gray-500">
                            {filter === '전체'
                                ? '등록된 재고가 없습니다'
                                : `${filter} 카테고리에 재고가 없습니다`}
                        </p>
                        <button
                            onClick={() => setShowAddModal(true)}
                            className="mt-4 px-6 py-2 bg-primary text-white rounded-full text-sm font-medium"
                        >
                            첫 재고 추가하기
                        </button>
                    </div>
                ) : (
                    <div className="animate-fadeIn">
                        {filteredItems.map(item => (
                            <InventoryCard
                                key={item.id}
                                item={item}
                                onClick={() => handleItemClick(item)}
                            />
                        ))}
                    </div>
                )}
            </main>

            {/* FAB */}
            <button
                onClick={() => setShowAddModal(true)}
                className="fixed bottom-6 right-6 w-14 h-14 bg-primary text-white rounded-full shadow-lg shadow-primary/30 flex items-center justify-center text-3xl font-light active:scale-95 transition-transform z-50"
            >
                +
            </button>

            {/* Modals */}
            <AddItemModal
                isOpen={showAddModal}
                onClose={() => setShowAddModal(false)}
                onSuccess={handleRefresh}
            />
            <EditItemModal
                isOpen={showEditModal}
                onClose={() => {
                    setShowEditModal(false);
                    setSelectedItem(null);
                }}
                onSuccess={handleRefresh}
                item={selectedItem}
            />

            <style>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
        </div>
    );
}
