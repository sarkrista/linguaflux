import { useContext } from "react";
import { ThemeContext } from "@/contexts/ThemeContext";
import styles from './Header.module.css';
import { logout } from "@/api/auth";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useTheme } from "@/hooks/useTheme";
import usePopupMessages from "@/hooks/usePopupMessages";
import { useAuth } from "@/hooks/useAuth";
import Tooltip from "../Tooltip/Tooltip";
import { PopupStatus } from "@/types/popup";

export const Header: React.FC = () => {
    const { theme, toggleTheme } = useTheme();

    const navigate = useNavigate();
    const auth = useAuth();
    const pMsgs = usePopupMessages();

    return (
        <header>
            <Link to='/dictionaries' replace className={styles.titleLogo}>
                linguaflux
            </Link>
            <div className={styles.headerControls}>
                <button
                    className={styles.themeSwitcher}
                    onClick={toggleTheme}>
                    {theme == 'light' ? '☀️' : '🌙'}
                </button>
                {auth.isAuth && (
                    <Tooltip content={'Log Out'} delay={500}>
                        <button className={styles.accountContainer} onClick={async () => {
                            await logout();
                            auth.logout();
                            pMsgs('Logged out successfully!', PopupStatus.Success);
                            navigate('/auth', {
                                replace: true
                            });
                        }}>
                            🐸
                        </button>
                    </Tooltip>
                )}
            </div>
        </header >
    );
};