import React, { useState, type MouseEventHandler } from 'react';
import { useNavigate } from 'react-router-dom';
import NotesModal from './NotesModal';
import SettingsModal from './SettingsModal';
import { useModal } from '@/hooks/useModal';
import type { Author } from '@/types/User';
import { Languages, type LanguageCode, type PatchDictionaryRequest } from '@/types/Dictionary';
import styles from './DictionaryCard.module.css';

export interface DictionaryCardProps {
    id: number;
    name: string;
    isPublic: boolean;
    author: Author;
    created: Date;
    updated: Date;
    language?: LanguageCode | null;
    progress: number;
    termsCount: number;
    onDelete: (id: number) => void;
}

const DictionaryCard: React.FC<DictionaryCardProps> = (props: DictionaryCardProps) => {
    const navigate = useNavigate();
    const modal = useModal();

    const [dictionaryData, setDictionaryData] = useState(props);

    const handleProperties: MouseEventHandler<HTMLButtonElement> = async (e) => {
        e.stopPropagation();

        const saved = await modal.open<PatchDictionaryRequest | null>(
            (close) => <SettingsModal id={props.id} onDeleted={props.onDelete} patchData={{
                name: dictionaryData.name,
                isPublic: dictionaryData.isPublic,
                targetLanguage: dictionaryData.language
            }} onClose={close} />
        );

        if (saved) {
            setDictionaryData({
                ...dictionaryData,
                name: saved.name ?? dictionaryData.name,
                isPublic: saved.isPublic ?? dictionaryData.isPublic,
                language: saved.targetLanguage,
                updated: new Date()
            });
        }
    }

    const handleNotes: MouseEventHandler<HTMLButtonElement> = async (e) => {
        e.stopPropagation();

        await modal.open<boolean>(
            (close) => <NotesModal dictionaryId={props.id} onClose={close} />
        );
    }

    const startTraining = (e: React.MouseEvent<HTMLButtonElement>) => {
        e.stopPropagation();

        // TODO: navigate to training page
    }

    const editDictionary = () => {
        navigate(`/dictionaries/${props.id}`);
    }

    const formatTime = (date: Date): string => {
        return Intl.DateTimeFormat('en-US', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        }).format(date);
    }

    return (
        <div onClick={editDictionary} className={styles.cardContainer}>
            <div className={styles.cardContent}>
                <div className={styles.cardHeader}>
                    <div className={styles.cardTitle}>
                        <label className={styles.title}>{dictionaryData.name}</label>
                        <label className={`${styles.accessibility} ${dictionaryData.isPublic ? styles.public : styles.private}`}>{dictionaryData.isPublic ? 'public' : 'private'}</label>
                    </div>
                    <div className={styles.optionsContainer}>
                        <button onClick={handleProperties} className={styles.propertiesBtn}>
                            ⚙️
                        </button>
                        <button onClick={handleNotes} className={styles.notesBtn}>
                            📌
                        </button>
                    </div>
                </div>

                <div className={styles.dictionaryData}>
                    <div className={styles.row}>
                        <span>Author</span>
                        <span>{props.author.userName}</span>
                    </div>
                    <div className={styles.row}>
                        <span>Terms</span>
                        <span>{props.termsCount}</span>
                    </div>
                    <div className={styles.row}>
                        <span>Created</span>
                        <span>{formatTime(props.created)}</span>
                    </div>
                    <div className={styles.row}>
                        <span>Updated</span>
                        <span>{formatTime(dictionaryData.updated)}</span>
                    </div>
                    {dictionaryData.language != null &&
                        <div className={styles.row}>
                            <span>Language</span>
                            <span>{Languages[dictionaryData.language]?.label}</span>
                        </div>
                    }
                    <div className={styles.row}>
                        <span>Progress</span>
                        <progress className={styles.progress}
                            value={props.progress ?? 0} max={100} />
                    </div>
                </div>
            </div>
            <button
                className={styles.cardTrainBtn}
                onClick={startTraining}>
                Train
            </button>
        </div>
    );
};

export default DictionaryCard;