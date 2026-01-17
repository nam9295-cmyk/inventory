import { useState } from 'react';
import PinLogin from './components/PinLogin';
import InventoryList from './components/InventoryList';

function App() {
    const [isAuthenticated, setIsAuthenticated] = useState(false);

    const handleLoginSuccess = () => {
        setIsAuthenticated(true);
    };

    const handleLogout = () => {
        setIsAuthenticated(false);
    };

    return (
        <div className="max-w-lg mx-auto min-h-screen">
            {isAuthenticated ? (
                <InventoryList onLogout={handleLogout} />
            ) : (
                <PinLogin onSuccess={handleLoginSuccess} />
            )}
        </div>
    );
}

export default App;
