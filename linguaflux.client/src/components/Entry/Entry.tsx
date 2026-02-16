import React, { useState } from 'react';
import styles from './Entry.module.css';

enum EntryType {
    text = 'text',
    password = 'password',
    email = 'email'
}

interface EntryProps {
    label?: string;
    placeholder?: string;
    required?: boolean;
    type: EntryType;
    value: string | undefined | null;
    error: string
    style?: React.CSSProperties;
    onChange: (value: string) => void;
    onBlur?: (e: React.FocusEvent<HTMLInputElement>) => void;
}

const Entry: React.FC<EntryProps> = ({ label, placeholder, required, type, value, error, style, onChange, onBlur }) => {
    const [showPassword, setShowPassword] = useState(false);
    const [inputType, setInputType] = useState(type);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        onChange(e.target.value);
    };

    const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
        if (onBlur)
            onBlur(e);
    }

    const EntryBody =
        <>
            <input
                required={required}
                className={`${styles.entryInput}
                                ${error ? styles.errorInput : ''}`}
                style={{
                    ...(inputType == 'password' && {
                        paddingRight: '55px',
                    })
                }}
                value={value ?? ''}
                type={inputType == 'password' ? showPassword ? 'text' : 'password' : type}
                placeholder={placeholder}
                onChange={handleChange}
                onBlur={handleBlur} />
            {
                inputType == 'password' &&
                <button className={styles.passwordInputShowBtn}
                    type='button'
                    onClick={() => setShowPassword(!showPassword)}>{showPassword ? "👀" : "🙈"}</button>
            }
        </>

    return (
        <div className={styles.entryContainer} style={{ ...style }}>
            <label className={`${styles.entryLabel} ${required && styles.requiredInputLabel}`}>
                {label}
            </label>
            {type == 'password'
                ?
                (
                    <div className={styles.passwordInputContainer}>
                        {EntryBody}
                    </div>
                )
                :
                (EntryBody)
            }

            <label className={styles.errorLabel}>
                {error}
            </label>
        </div>
    );
};

export { Entry, EntryType };