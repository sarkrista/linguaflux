import React, { useState } from 'react';
import { Entry, EntryType } from '@/components/Entry/Entry';
import type { Term } from '@/types/Dictionary';
import styles from './TermCard.module.css';

interface Props {
    onChange: (term: Term) => void;
    onDelete: (term: Term) => void;
    term: Term;
}

const TermCard: React.FC<Props> = ({ onChange, onDelete, term }) => {

    const [termData, setTermData] = useState<Term>({
        value: term.value,
        definition: term.definition,
        example: term.example,
        translation: term.translation,
        renderKey: term.renderKey
    });

    const handleChange = (field: string, value: string) => {
        setTermData(prev => ({ ...prev, [field]: value }));
        onChange(termData);
    }

    const handleBlur = (field: string, value: string) => {
        // TODO: validate fields
    }

    const handleDelete = () => {
        onDelete(termData);
    };

    return (
        <div className={styles.termContainer}>
            <button className={styles.deleteButton} onClick={handleDelete}>
                ❌
            </button>
            <div className={styles.termContent}>
                <Entry
                    required={false}
                    label='Value'
                    value={termData.value}
                    placeholder='term value'
                    error={''}
                    onChange={val => handleChange('value', val)}
                    onBlur={(e) => handleBlur('', e.target.value)}
                    type={EntryType.text} />

                <Entry
                    required={false}
                    label='Definition'
                    value={termData.definition}
                    placeholder='term definition'
                    error={''}
                    onChange={val => handleChange('definition', val)}
                    onBlur={(e) => handleBlur('', e.target.value)}
                    type={EntryType.text} />

                <Entry
                    required={false}
                    label='Example'
                    value={termData.example}
                    placeholder='example of term usage'
                    error={''}
                    onChange={val => handleChange('example', val)}
                    onBlur={(e) => handleBlur('', e.target.value)}
                    type={EntryType.text} />

                <Entry
                    required={false}
                    label='Translation'
                    value={termData.translation}
                    placeholder='term translation'
                    error={''}
                    onChange={val => handleChange('translation', val)}
                    onBlur={(e) => handleBlur('', e.target.value)}
                    type={EntryType.text} />
            </div>
        </div>
    );
};

export default TermCard;