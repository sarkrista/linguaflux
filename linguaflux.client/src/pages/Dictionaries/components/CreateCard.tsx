import React from 'react';
import cardStyles from './DictionaryCard.module.css';
import { useModal } from '@/hooks/useModal';
import CreateCardModal from './CreateCardModal';
import type { Dictionary } from '@/types/Dictionary';
import styles from './CreateCard.module.css';

interface Props {
    onCreated: (value: Dictionary) => void;
}

const CreateCard: React.FC<Props> = ({ onCreated }) => {
    const modal = useModal();

    const handleCreate = async () => {
        const newDictionary = (await modal.open<Dictionary | null>(
            (close) => <CreateCardModal onClose={close} />
        ));

        if (newDictionary) {
            onCreated(newDictionary);
        }
    }

    return (
        <div className={`${cardStyles.cardContainer} ${styles.createCardLabel}`}
            onClick={handleCreate}>
            +
        </div>
    );
};

export default CreateCard;