import React, { useEffect, useState } from 'react';
import { Entry, EntryType } from '../../../components/Entry/Entry';
import { register } from '@/api/auth';
import usePopupMessages from '@/hooks/usePopupMessages';
import { useNavigate } from 'react-router-dom';
import { PopupStatus } from '@/types/popup';
import { showError } from '@/utils/errorUtils';

const RegistrationForm: React.FC = () => {
    const navigate = useNavigate();
    const pMsgs = usePopupMessages();

    const [form, setForm] = useState({
        username: '',
        email: '',
        password: ''
    });

    const [errors, setErrors] = useState({
        username: '',
        email: '',
        password: ''
    });

    const [submitDisabled, setSubmitDisabled] = useState(true);

    const validateField = (field: string, value: string) => {
        switch (field) {
            case 'email':
                if (!/\S+@\S+\.\S+/.test(value)) return 'invalid email';
                return '';
            case 'password':
                if (!/[A-Z]/.test(value)) return 'add uppercase letter';
                if (!/[0-9]/.test(value)) return 'add a number';
                return '';
            case 'username':
                if (value.length < 4) return 'should be more than 3 symbols';
                if (/[^a-zA-Z0-9_]/g.test(value)) return 'only "a-z" letters, "0-9" numbers and "_" underscore symbol are allowed';
                return '';
            default:
                return '';
        }
    };

    const handleChange = (field: string, value: string) => {
        setForm(prev => ({ ...prev, [field]: value }));
    };

    const handleBlur = (field: string, value: string) => {
        setErrors(prev => ({
            ...prev,
            [field]: validateField(field, value)
        }));
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        const newErrors = {
            email: validateField('email', form.email),
            password: validateField('password', form.password),
            username: validateField('username', form.username),
        };
        setErrors(newErrors);

        if (Object.values(newErrors).every(e => !e)) {
            try {
                await register({
                    userName: form.username,
                    email: form.email,
                    password: form.password
                });

                pMsgs('Successfully created new account!', PopupStatus.Success);

                navigate('/dictionaries');
            }
            catch (err) {                
                showError(err, pMsgs);
            }
        }
    }

    useEffect(() => {
        setSubmitDisabled(!Object.values(errors).every(err => err === ''));
    }, [errors]);

    return (
        <>
            <form onSubmit={handleSubmit}>
                <Entry
                    required={true}
                    label='Username'
                    value={form.username}
                    placeholder='username'
                    error={errors.username}
                    onChange={val => handleChange('username', val)}
                    onBlur={(e) => handleBlur('username', e.target.value)}
                    type={EntryType.text} />
                <Entry
                    required={true}
                    label='Email'
                    value={form.email}
                    placeholder='example@email.com'
                    error={errors.email}
                    onChange={val => handleChange('email', val)}
                    onBlur={(e) => handleBlur('email', e.target.value)}
                    type={EntryType.email} />
                <Entry
                    required={true}
                    label='Password'
                    value={form.password}
                    placeholder='password'
                    error={errors.password}
                    onChange={val => handleChange('password', val)}
                    onBlur={(e) => handleBlur('password', e.target.value)}
                    type={EntryType.password} />

                <button disabled={submitDisabled} type='submit'>
                    Register
                </button>
            </form>
        </>
    );
};

export default RegistrationForm;