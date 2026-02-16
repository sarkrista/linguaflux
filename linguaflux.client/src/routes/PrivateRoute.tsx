import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import usePopupMessages from '@/hooks/usePopupMessages';
import '../App.css';
import { PopupStatus } from '@/types/popup';
import { showError } from '@/utils/errorUtils';

function PrivateRoute() {
    const auth = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const pMsgs = usePopupMessages();

    if (!auth.authChecked)
        return;

    try {
        if (!auth.isAuth) {
            if (!location.state?.fromRouteGuard) {
                pMsgs('You should log in first!', PopupStatus.Error);
            }
            navigate('/auth', {
                replace: true,
                state: { fromRouteGuard: true }
            });
        }
    }
    catch (err) {
        showError(err, pMsgs);
    }

    return (
        <Outlet />
    );
}

export default PrivateRoute;
