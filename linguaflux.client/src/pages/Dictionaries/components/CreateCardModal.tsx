import React, { useEffect, useState } from 'react';
import { useModal } from '@/hooks/useModal';
import { Languages, type CreateDictionaryRequest, type Dictionary, type LanguageCode } from '@/types/Dictionary';
import { Entry, EntryType } from '@/components/Entry/Entry';
import usePopupMessages from '@/hooks/usePopupMessages';
import { create } from '@/api/dictionaries';
import Tooltip from '@/components/Tooltip/Tooltip';
import Checkbox from '@/components/Checkbox/Checkbox';
import { Select } from '@/components/Select/Select';
import modalStyles from '@/components/Modal/Modal.module.css';
import styles from './CreateCardModal.module.css';
import { PopupStatus } from '@/types/popup';
import { showError } from '@/utils/errorUtils';

interface Props {
    onClose: (dictionary: Dictionary) => void;
}

const CreateCardModal: React.FC<Props> = ({ onClose }: Props) => {
    const [name, setName] = useState('');
    const [accessibility, setAccessibility] = useState(false);
    const [language, setLanguage] = useState<LanguageCode | null>(null);

    const modal = useModal();
    const pMsgs = usePopupMessages();

    const createDictionary = async (): Promise<Dictionary | null> => {
        const dictionaryDto: CreateDictionaryRequest = {
            isPublic: accessibility,
            name: name,
            targetLanguage: language
        }

        try {
            let data = await create(dictionaryDto);
            return data;
        }
        catch (err) {
            showError(err, pMsgs);
        }

        return null;
    };

    useEffect(() => {
        modal.setTitle('New Dictionary');
        modal.setIcon('📘✨');

        modal.setAccept(async () => {
            modal.block('creating...');

            try {
                let newDictionary = await createDictionary();

                if (newDictionary != null)
                    onClose(newDictionary);
            }
            catch (err) {
                showError(err, pMsgs);
            } finally {
                modal.unblock();
                modal.close();
            }
        });

        modal.setDecline(() => {
            modal.close();
        })
    }, [name, accessibility, language]);

    const handleLanguageChange = (value: string | null) => {
        setLanguage(value as LanguageCode);
    };

    const languageOptions = Object.keys(Languages).map(key => ({
        label: Languages[key as keyof typeof Languages].label,
        value: Languages[key as keyof typeof Languages].html
    }));

    return (
        <form className={styles.modalContainer}>
            <div className={modalStyles.row}>
                <Entry
                    style={{
                        margin: '0'
                    }}
                    label='Title'
                    value={name}
                    error=''
                    onBlur={() => { }}
                    onChange={setName}
                    type={EntryType.text} />
            </div>
            <div className={modalStyles.row}>
                <label>Target Language:</label>
                <Tooltip content={'For navigation purposes only.'}>
                    <Select
                        selected={language}
                        values={languageOptions}
                        placeholder='Choose a language'
                        onChange={handleLanguageChange} />
                </Tooltip>
            </div>
            <div className={modalStyles.row}>
                <label>Accessibility:</label>
                <Tooltip content='Make your dictionary visible to any user or guest.'>
                    <Checkbox
                        text='Public'
                        isChecked={accessibility}
                        onChange={setAccessibility} />
                </Tooltip>
            </div>
        </form >
    );
};

export default CreateCardModal;