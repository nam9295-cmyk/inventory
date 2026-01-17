export default function InventoryCard({ item, onClick }) {
    const getExpiryStatus = () => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const expiryDate = item.expiryDate?.toDate ? item.expiryDate.toDate() : new Date(item.expiryDate);
        expiryDate.setHours(0, 0, 0, 0);

        const diffTime = expiryDate - today;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        return { diffDays, expiryDate };
    };

    const { diffDays, expiryDate } = getExpiryStatus();
    const isExpiringSoon = diffDays <= 14;
    const isExpired = diffDays < 0;

    const formatDate = (date) => {
        const d = date?.toDate ? date.toDate() : new Date(date);
        return d.toLocaleDateString('ko-KR', {
            year: '2-digit',
            month: 'short',
            day: 'numeric'
        });
    };

    const getCategoryEmoji = (category) => {
        switch (category) {
            case '초콜릿': return '🍫';
            case '차(Tea)': return '🍵';
            case '원재료': return '📦';
            case '포장재': return '🎁';
            default: return '📋';
        }
    };

    const getCategoryColor = (category) => {
        switch (category) {
            case '초콜릿': return 'bg-amber-100 text-amber-700';
            case '차(Tea)': return 'bg-green-100 text-green-700';
            case '원재료': return 'bg-blue-100 text-blue-700';
            case '포장재': return 'bg-purple-100 text-purple-700';
            default: return 'bg-gray-100 text-gray-700';
        }
    };

    return (
        <div
            onClick={onClick}
            className={`
        p-4 rounded-2xl mb-3 cursor-pointer 
        transition-all duration-200 active:scale-[0.98]
        ${isExpired
                    ? 'bg-red-50 border-2 border-red-200'
                    : isExpiringSoon
                        ? 'bg-red-50/50 border border-red-100'
                        : 'bg-white border border-gray-100'
                }
        shadow-sm hover:shadow-md
      `}
        >
            <div className="flex items-start justify-between">
                {/* Left: Product Info */}
                <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                        <span className={`text-xs px-2 py-1 rounded-full ${getCategoryColor(item.category)}`}>
                            {getCategoryEmoji(item.category)} {item.category}
                        </span>
                        {item.location && (
                            <span className="text-xs text-gray-400">
                                📍 {item.location}
                            </span>
                        )}
                    </div>

                    <h3 className="text-base font-semibold text-gray-800 mb-2">
                        {item.productName}
                    </h3>

                    <div className="flex items-center gap-3 text-xs text-gray-500">
                        <span>입고 {formatDate(item.entryDate)}</span>
                        <span className={isExpiringSoon ? 'text-danger font-medium' : ''}>
                            유통기한 {formatDate(item.expiryDate)}
                            {isExpired && ' (만료)'}
                            {!isExpired && isExpiringSoon && ` (D-${diffDays})`}
                        </span>
                    </div>
                </div>

                {/* Right: Quantity */}
                <div className="text-right ml-4">
                    <div className={`text-3xl font-bold ${isExpiringSoon ? 'text-danger' : 'text-primary'}`}>
                        {item.quantity}
                    </div>
                    <div className="text-sm text-gray-400">{item.unit}</div>
                </div>
            </div>
        </div>
    );
}
