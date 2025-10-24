import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import usePopupMessages from '@/hooks/usePopupMessages';
import { useAuth } from '@/hooks/useAuth';
import '../App.css';
import { PopupStatus } from '@/types/popup';
import { showError } from '@/utils/errorUtils';

function PublicRoute() {
    const auth = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const pMsgs = usePopupMessages();

    if (!auth.authChecked)
        return;

    try {
        if (auth.isAuth) {
            if (!location.state?.fromRouteGuard) {
                pMsgs('You are already logged in!', PopupStatus.Error);
            }

            navigate('/dictionaries', {
                replace: true,
                state: { fromRouteGuard: true }
            });
        }
    }
    catch (err) {
        showError(err, pMsgs);
    }

    return <Outlet />;
}

export default PublicRoute;