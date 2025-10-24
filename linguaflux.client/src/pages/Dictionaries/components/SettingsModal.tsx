import { useEffect, useState } from 'react';
import { Entry, EntryType } from '@/components/Entry/Entry';
import Checkbox from '@/components/Checkbox/Checkbox';
import { useModal } from '@/hooks/useModal';
import usePopupMessages from '@/hooks/usePopupMessages';
import { deleteById, patchById } from '@/api/dictionaries';
import { Languages, type LanguageCode, type PatchDictionaryRequest } from '@/types/Dictionary';
import Tooltip from '@/components/Tooltip/Tooltip';
import { Select } from '@/components/Select/Select';
import modalStyles from '@/components/Modal/Modal.module.css';
import styles from './SettingsModal.module.css';
import { PopupStatus } from '@/types/popup';
import { showError } from '@/utils/errorUtils';

interface SettingsModalProps {
    id: number;
    patchData: PatchDictionaryRequest;
    onDeleted: (id: number) => void;
    onClose: (updatedData: PatchDictionaryRequest | null) => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ id, patchData, onClose, onDeleted }) => {
    const modal = useModal();
    const pMsgs = usePopupMessages();

    const [dictionaryData, setDictionaryData] = useState(patchData);
    const [deletionConfirmed, setDeletionConfirmed] = useState(false);

    useEffect(() => {
        modal.setIsDirty(true);

        modal.setAccept(async () => {
            modal.block('saving...');
            try {
                await patchById(id, dictionaryData);
                onClose(dictionaryData);
            }
            catch (err) {
                showError(err, pMsgs);
                onClose(null);
            } finally {
                modal.unblock();
                modal.close();
            }
        });
    }, [dictionaryData]);

    useEffect(() => {
        modal.setIcon('⚙️');
        modal.setTitle('Settings');

        modal.setIsDirty(false);
    }, []);

    useEffect(() => {
        modal.setDirtyDecline(() => {
            pMsgs('Unsaved changes will be lost!', PopupStatus.Warning);
        });
    }, []);

    useEffect(() => {
        modal.setDecline(() => {
            modal.close();
        })
    }, [dictionaryData]);

    const handleNameChanged = (value: string) => {
        setDictionaryData({
            ...dictionaryData,
            name: value,
        });
    }

    const handleDelete = async () => {
        if (!deletionConfirmed) {
            setDeletionConfirmed(true);
            return;
        }
        try {
            modal.block('deleting…');
            await deleteById(id);
            onDeleted(id);
        }
        catch (err) {
            showError(err, pMsgs);
        } finally {
            modal.close();
        }
    }

    const handleLanguageChange = (value: string | null) => {
        setDictionaryData({
            ...dictionaryData,
            targetLanguage: value as LanguageCode
        });
    }

    const handleAccessibilityChange = (value: boolean) => {
        setDictionaryData({ ...dictionaryData, isPublic: value });
    }

    const languageOptions = Object.keys(Languages).map(key => ({
        label: Languages[key as keyof typeof Languages].label,
        value: Languages[key as keyof typeof Languages].html
    }))

    return (
        <form className={styles.settingsContainer}>
            <div className={modalStyles.row} >
                <Entry
                    style={{
                        margin: '0'
                    }}
                    value={dictionaryData.name}
                    error=''
                    onChange={handleNameChanged}
                    type={EntryType.text}
                    label='Title' />
            </div>
            <div className={modalStyles.row}>
                <Tooltip content={'For navigation purposes only.'}>
                    <label>Target Language:</label>
                </Tooltip>
                <Select
                    selected={dictionaryData.targetLanguage}
                    values={languageOptions}
                    placeholder='Choose a language'
                    onChange={handleLanguageChange} />
            </div>
            <div className={modalStyles.row}>
                <Tooltip content='Make your dictionary visible to any user or guest.'>
                    <label>Accessibility:</label>
                </Tooltip>
                <Checkbox
                    isChecked={dictionaryData.isPublic!}
                    onChange={handleAccessibilityChange}
                    text='Public' />
            </div>
            <button
                className={styles.deleteBtn}
                type='button'
                onBlur={() => {
                    setDeletionConfirmed(false);
                }}
                onClick={handleDelete}>
                {deletionConfirmed ? 'SURE?' : `🗑️ Delete ${patchData.name}`}
            </button>
        </form>
    );
}

export default SettingsModal;