import React, { useState } from 'react';
import LoginForm from './components/LoginForm';
import RegistrationForm from './components/RegistrationForm';
import usePageTitle from '@/hooks/usePageTitle';
import cloud from '@/assets/images/cloud.png';
import fluxy from '@/assets/images/fluxy_frog.png';
import Parallax from '@/components/Parallax/Parallax';
import styles from './Auth.module.css';

const Auth: React.FC = () => {
    const [mode, setMode] = useState<"login" | "register">("login");
    usePageTitle(mode == 'login' ? 'Log In' : 'Registration');

    const toggleMode = () => {
        setMode(prev => (prev === "login" ? "register" : "login"));
    };

    return (
        <div className={styles.authFormContainer}>
            <div className={styles.titleContainer}>
                <Parallax depth={8}>
                    <img src={cloud} className={styles.cloudImage} style={{
                        top: '-50px',
                        left: '150px',
                        transform: 'scale(3)'
                    }} />
                </Parallax>
                <Parallax depth={30}>
                    <img src={cloud} className={styles.cloudImage} style={{
                        top: '-200px',
                        left: '400px',
                        transform: 'scale(4)'
                    }} />
                </Parallax>
                <Parallax depth={50}>
                    <img src={cloud} className={styles.cloudImage} style={{
                        top: '-100px',
                        left: '0px',
                        transform: 'scale(6)'
                    }} />
                </Parallax>
                <img src={fluxy} className={styles.fluxyImage} />
                <label className={styles.titleLabel}>
                    linguaflux
                </label>
            </div>

            {mode === "login" ? <LoginForm /> : <RegistrationForm />}
            {mode === 'login'
                ?
                <p>Still have no account? <a onClick={toggleMode}>Create!</a></p>
                :
                <p>Already have an account? <a onClick={toggleMode}>Log In!</a></p>
            }
        </div>
    );
};

export default Auth;