import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Entry, EntryType } from '@/components/Entry/Entry';
import usePopupMessages from '@/hooks/usePopupMessages';
import { useAuth } from '@/hooks/useAuth';
import { login, me } from '@/api/auth';
import { PopupStatus } from '@/types/popup';

const LoginForm: React.FC = () => {
    const [form, setForm] = useState({
        email: '',
        password: ''
    });

    const [errors, setErrors] = useState({
        email: '',
        password: ''
    });

    const [submitDisabled, setSubmitDisabled] = useState(true);

    const auth = useAuth();
    const pMsgs = usePopupMessages();
    const navigate = useNavigate();

    const validateField = (field: string, value: string) => {
        switch (field) {
            case 'email':
                if (!/\S+@\S+\.\S+/.test(value)) return 'invalid email';
                return '';
            case 'password':
                if (!/[A-Z]/.test(value)) return 'add uppercase letter';
                if (!/[0-9]/.test(value)) return 'add a number';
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
            password: validateField('password', form.password)
        };
        setErrors(newErrors);

        if (Object.values(newErrors).every(e => !e)) {
            try {
                await login({
                    email: form.email,
                    password: form.password
                });

                let data = await me();

                if (!data)
                    throw new Error('Login failed!');

                auth.login({
                    email: data.email,
                    userName: data.userName
                });

                navigate('/dictionaries', {
                    replace: true
                });
            }
            catch (err) {
                pMsgs('Login failed: ' + err, PopupStatus.Error);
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
                    Log In
                </button>
            </form>
        </>
    );
};

export default LoginForm;