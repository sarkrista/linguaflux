import type { ReactNode } from "react";
import styles from './Modal.module.css';

interface ModalProps {
    children: ReactNode;
    title: string;
    onAccept?: (() => void) | null;
    onDecline?: (() => void) | null;
    loading: boolean;
    loadingMsg: string;
    icon?: string;
    isDirty?: boolean;
    onDirtyDecline?: (() => void) | null;
}

export const Modal: React.FC<ModalProps> = ({ children, title, onAccept, onDecline, loading, loadingMsg, icon, isDirty, onDirtyDecline }) => {
    return (
        <fieldset
            disabled={loading}
            className={`${styles.overlay} ${loading ? styles.blocked : ''}`}
            onClick={() => { if (!loading) onDecline?.() }}>
            <div className={styles.modalContainer} onClick={(e) => {
                // Prevent event bubbling to the overlay when clicked on modal or its components
                e.stopPropagation();
            }}>
                <div className={styles.header}>
                    <div>
                        <span className={`${styles.icon} ${loading ? styles.loadingIcon : ''}`}>
                            {loading ? '⌛' : icon}
                        </span>
                        <label className={`${styles.title} ${isDirty && styles.dirtyTitle}`}>
                            {loading ? loadingMsg : title}
                        </label>
                    </div>
                    <button
                        className={styles.closeBtn}
                        onClick={() => { onDecline?.() }}>
                        ❌
                    </button>
                </div>
                {children}
                <div className={styles.controlButtons}>
                    <button
                        type='button'
                        className={styles.acceptBtn}
                        onClick={() => { onAccept?.() }}>
                        Accept
                    </button>
                    <button
                        type='button'
                        className={styles.declineBtn}
                        onClick={() => { onDecline?.() }}>
                        Decline
                    </button>
                </div>
            </div>
        </fieldset>
    );
}