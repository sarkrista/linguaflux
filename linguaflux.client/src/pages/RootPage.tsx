import React from 'react';
import { useAuth } from '@/hooks/useAuth';
import Dictionaries from './Dictionaries/Dictionaries';
import Auth from './Auth/Auth';

const RootPage: React.FC = () => {
    const auth = useAuth();

    return auth.isAuth ? <Dictionaries /> : <Auth />;
};

export default RootPage;