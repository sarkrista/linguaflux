import React from 'react';
import styles from './Select.module.css';

interface Props {
    selected: string | undefined | null;
    values: {
        value: string,
        label: string
    }[];
    placeholder?: string;
    onChange: (value: string | null) => void;
}

const Select: React.FC<Props> = ({ selected, values, placeholder, onChange }) => {
    const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        onChange(e.target.value);
    }

    return (
        <div className={styles.languageRow}>
            <select value={selected ?? ''} onChange={handleChange}>
                {placeholder && (
                    <option value={''} disabled>
                        {placeholder}
                    </option>
                )}
                {values.map(({ value, label }, index) => (
                    <option key={index} value={value}>
                        {label}
                    </option>
                ))}
            </select>
            <button className={styles.searchBtn}
                onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
                    e.preventDefault();
                    onChange(null);
                }}>
                Clear
            </button>
        </div>
    );
};

export { Select };