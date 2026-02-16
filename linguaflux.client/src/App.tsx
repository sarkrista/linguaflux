import { StrictMode } from 'react';
import { ThemeProvider } from './providers/ThemeProvider';
import AppRoutes from './routes/AppRoutes';
import './App.css';

function App() {
    return (
        <StrictMode>
            <ThemeProvider>
                <AppRoutes />
            </ThemeProvider>
        </StrictMode>
    );
}

export default App;