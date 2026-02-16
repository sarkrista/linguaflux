import { Link } from 'react-router-dom';
import styles from './Pagination.module.css';

interface Props {
    current: number;
    countOfPages: number;
}

export const Pagination: React.FC<Props> = ({ current, countOfPages }) => {
    return (
        <div className={styles.paginationContainer}>
            <Link
                to={`?page=${Math.max(current - 1, 1)}`}
                className={styles.paginationItem}>‹</Link>
            {
                Array.from({ length: countOfPages }, (_, i) => {
                    const page = i + 1;
                    const isActive = page === current;

                    return (
                        <Link
                            key={page}
                            to={`?page=${page}`}
                            className={`${styles.paginationItem} ${isActive ? styles.currentPage : ''}`}
                        >
                            {page}
                        </Link>
                    )
                })
            }
            <Link
                to={`?page=${Math.min(current + 1, countOfPages)}`}
                className={styles.paginationItem}>›</Link>
        </div>
    );
};

