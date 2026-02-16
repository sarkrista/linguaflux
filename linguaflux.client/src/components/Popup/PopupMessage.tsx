import React from 'react';
import type { Popup } from '@/types/popup';
import styles from './PopupMessage.module.css';

export const PopupMessage: React.FC<Popup> = ({ text, status }) => {
    return (
        <div className={`${styles.messageContainer} ${styles[status]}`}>
            <label>{text}</label>
        </div>
    );
};