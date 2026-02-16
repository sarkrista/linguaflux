import { useEffect, useState } from 'react';
import { useModal } from '@/hooks/useModal';
import { getNotes, setNotes } from '@/api/dictionaries';
import usePopupMessages from '@/hooks/usePopupMessages';
import styles from './NotesModal.module.css';
import { PopupStatus } from '@/types/popup';
import { showError } from '@/utils/errorUtils';

interface NotesModalProps {
    dictionaryId: number;
    onClose: (res: boolean) => void;
}

const NotesModal: React.FC<NotesModalProps> = ({ dictionaryId, onClose }) => {
    const modal = useModal();
    const pMsgs = usePopupMessages();

    const [content, setContent] = useState('');

    useEffect(() => {
        async function fetchNotes() {
            const text = await getNotes(dictionaryId);
            setContent(text?.content ?? '');
        }

        fetchNotes();
    }, [dictionaryId]);

    useEffect(() => {
        modal.setAccept(async () => {
            modal.block('saving...');

            try {
                setNotes(dictionaryId, {
                    content: content
                });

                pMsgs('Saved!', PopupStatus.Success);

                onClose(true);
            }
            catch (err) {
                showError(err, pMsgs);
                onClose(false);
            } finally {
                modal.unblock();
            }
        });

        modal.setDecline(() => {
            modal.close();
        })
    }, [content, dictionaryId]);

    useEffect(() => {
        modal.setTitle('Notes');
        modal.setIcon('📝');
    }, []);

    return (
        <div className={styles.notesContainer}>
            <textarea className={styles.notesArea} onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => {
                setContent(e.target.value);
            }}
                value={content} />
        </div>
    );
};

export default NotesModal;