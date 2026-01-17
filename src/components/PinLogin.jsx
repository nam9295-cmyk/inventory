import { useState } from 'react';

export default function PinLogin({ onSuccess }) {
    const [pin, setPin] = useState('');
    const [error, setError] = useState(false);
    const [shake, setShake] = useState(false);

    const CORRECT_PIN = '1234';

    const handleNumberClick = (num) => {
        if (pin.length < 4) {
            const newPin = pin + num;
            setPin(newPin);
            setError(false);

            if (newPin.length === 4) {
                if (newPin === CORRECT_PIN) {
                    setTimeout(() => onSuccess(), 200);
                } else {
                    setError(true);
                    setShake(true);
                    setTimeout(() => {
                        setPin('');
                        setShake(false);
                    }, 500);
                }
            }
        }
    };

    const handleDelete = () => {
        setPin(pin.slice(0, -1));
        setError(false);
    };

    const renderDots = () => {
        return (
            <div className="flex justify-center gap-4 mb-8">
                {[0, 1, 2, 3].map((i) => (
                    <div
                        key={i}
                        className={`w-4 h-4 rounded-full transition-all duration-200 ${i < pin.length
                                ? error
                                    ? 'bg-danger scale-110'
                                    : 'bg-primary scale-110'
                                : 'bg-gray-200'
                            }`}
                    />
                ))}
            </div>
        );
    };

    const renderKeypad = () => {
        const keys = [
            ['1', '2', '3'],
            ['4', '5', '6'],
            ['7', '8', '9'],
            ['', '0', 'del'],
        ];

        return (
            <div className="grid grid-cols-3 gap-4 max-w-xs mx-auto">
                {keys.flat().map((key, i) => {
                    if (key === '') {
                        return <div key={i} className="w-20 h-16" />;
                    }
                    if (key === 'del') {
                        return (
                            <button
                                key={i}
                                onClick={handleDelete}
                                className="w-20 h-16 flex items-center justify-center text-gray-500 active:bg-gray-100 rounded-2xl transition-colors"
                            >
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="h-7 w-7"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M12 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2M3 12l6.414 6.414a2 2 0 001.414.586H19a2 2 0 002-2V7a2 2 0 00-2-2h-8.172a2 2 0 00-1.414.586L3 12z"
                                    />
                                </svg>
                            </button>
                        );
                    }
                    return (
                        <button
                            key={i}
                            onClick={() => handleNumberClick(key)}
                            className="w-20 h-16 text-2xl font-medium text-gray-800 bg-white rounded-2xl shadow-sm active:bg-gray-50 active:scale-95 transition-all"
                        >
                            {key}
                        </button>
                    );
                })}
            </div>
        );
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center px-6">
            {/* Logo */}
            <div className="mb-12 text-center">
                <div className="text-4xl mb-2">🍫</div>
                <h1 className="text-xl font-bold text-gray-800">베리굿초콜릿</h1>
                <p className="text-sm text-gray-500 mt-1">재고관리</p>
            </div>

            {/* PIN Input Display */}
            <div className={`mb-8 ${shake ? 'animate-shake' : ''}`}>
                <p className="text-center text-gray-600 mb-6 text-base">
                    {error ? '비밀번호가 틀렸습니다' : '접속 코드를 입력하세요'}
                </p>
                {renderDots()}
            </div>

            {/* Keypad */}
            {renderKeypad()}

            <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          20%, 60% { transform: translateX(-10px); }
          40%, 80% { transform: translateX(10px); }
        }
        .animate-shake {
          animation: shake 0.4s ease-in-out;
        }
      `}</style>
        </div>
    );
}
