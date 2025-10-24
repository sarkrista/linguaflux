import styles from './PageLoader.module.css';

export const PageLoader: React.FC = () => {
    return (
        <div className={styles.container}><label>Loading</label><span>⏳</span></div>
    );
};
