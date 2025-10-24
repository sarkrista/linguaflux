import { Routes, Route } from 'react-router-dom';
import Auth from '../pages/Auth/Auth';
import Dictionaries from '../pages/Dictionaries/Dictionaries';
import PublicRoute from './PublicRoute';
import PrivateRoute from './PrivateRoute';
import { Layout } from '@/components/Layout/Layout';
import { AuthProvider } from '@/providers/AuthProvider';
import RootPage from '@/pages/RootPage';
import '../App.css';

function AppRoutes() {
    return (
        <AuthProvider>
            <Layout>
                <Routes>
                    <Route element={<PublicRoute />}>
                        <Route path='/' element={
                            <RootPage />
                        } />
                    </Route>
                    <Route element={<PublicRoute />}>
                        <Route path='/auth' element={
                            <Auth />
                        } />
                    </Route>
                    <Route element={<PrivateRoute />}>
                        <Route path='/dictionaries' element={
                            <Dictionaries />
                        } />
                    </Route>
                </Routes>
            </Layout>
        </AuthProvider>
    );
}

export default AppRoutes;
