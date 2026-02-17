import { Routes, Route } from 'react-router-dom';
import RootPage from '@/pages/RootPage';
import Auth from '@/pages/Auth/Auth';
import Dictionaries from '@/pages/Dictionaries/Dictionaries';
import Dictionary from '@/pages/Dictionary/Dictionary';
import PublicRoute from './PublicRoute';
import PrivateRoute from './PrivateRoute';
import { Layout } from '@/components/Layout/Layout';
import { AuthProvider } from '@/providers/AuthProvider';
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
                    <Route element={<PrivateRoute />}>
                        <Route path='/dictionaries/:dictionaryId' element={
                            <Dictionary />
                        } />
                    </Route>
                </Routes>
            </Layout>
        </AuthProvider>
    );
}

export default AppRoutes;
