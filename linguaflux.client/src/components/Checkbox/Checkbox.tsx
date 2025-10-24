import styles from './Checkbox.module.css';

interface Props {
    text: string;
    isChecked: boolean;
    onChange: (value: boolean) => void;
}

const Checkbox: React.FC<Props> = ({ text, isChecked, onChange }) => {
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        onChange(e.target.checked);
    };

    return (
        <div className={styles.container}>
            <label onClick={() => onChange(!isChecked)}>
                {text}
            </label>
            <input
                checked={isChecked}
                onChange={handleChange}
                type='checkbox' />
        </div>
    );
}

export default Checkbox;