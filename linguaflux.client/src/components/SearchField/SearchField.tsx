import React from 'react';
import styles from './SearchField.module.css';
import { Entry, EntryType } from '../Entry/Entry';

interface EntryProps {
    text?: string;
    placeholder?: string;
}

const SearchField: React.FC<EntryProps> = ({ text, placeholder }) => {
    return (
        <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'start',
            backgroundColor: '#8882'
        }}>
            <Entry
                value={text ?? ''}
                error=''
                placeholder={placeholder}
                onBlur={() => { }}
                onChange={() => { }}
                type={EntryType.text} />
            <button className={styles.searchBtn}>
                🔍
            </button>
        </div>
    );
};

export { SearchField, EntryType };