import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import DictionaryCard from './components/DictionaryCard';
import CreateCard from './components/CreateCard';
import usePageTitle from '@/hooks/usePageTitle';
import usePopupMessages from '@/hooks/usePopupMessages';
import dictionariesApi from '@/api/dictionaries';
import { type Dictionary } from '@/types/Dictionary';
import { PageLoader } from '@/components/PageLoader/PageLoader';
import { useAuth } from '@/hooks/useAuth';
import { Pagination } from '@/components/Pagination/Pagination';
import styles from './Dictionaries.module.css';
import { PopupStatus } from '@/types/popup';
import { showError } from '@/utils/errorUtils';

const Dictionaries: React.FC = () => {
    usePageTitle('Dictionaries');

    const pageSize = 8;

    const navigate = useNavigate();
    const location = useLocation();

    const auth = useAuth();
    const pMsgs = usePopupMessages();

    const searchParams = new URLSearchParams(location.search);
    const currentPage = parseInt(searchParams.get('page') ?? '1');

    const [loading, setLoading] = useState(true);
    const [dictionaries, setDictionaries] = useState<Dictionary[]>([]);
    const [countOfPages, setCountOfPages] = useState(0);

    const handleDictionaryCreated = (newDictionary: Dictionary) => {
        setDictionaries([...dictionaries, newDictionary]);

        pMsgs(`Dictionary ${newDictionary.name} was created successfully!`,
            PopupStatus.Success);
    };

    const handleDictionaryDeleted = (id: number) => {
        const toDeleteDictionary = dictionaries.find(d => d.id === id);
        if (toDeleteDictionary == null)
            return;

        setDictionaries((prevDictionaries) => {
            return prevDictionaries
                .filter(d => d.id !== toDeleteDictionary.id);
        });

        pMsgs(`Dictionary ${toDeleteDictionary.name} was deleted successfully!`,
            PopupStatus.Success);
    };

    useEffect(() => {
        const initPage = async () => {
            if (currentPage < 1) {
                navigate('/dictionaries?page=' + 1 + '&size=' + pageSize);
            }

            let countFromApi = await dictionariesApi.count();
            let adjastedCount = Math.ceil(countFromApi / pageSize);

            if (countFromApi % pageSize == 0)
                adjastedCount++;

            if (currentPage > adjastedCount) {
                navigate('/dictionaries?page=' + adjastedCount + '&size=' + pageSize);
            }

            setCountOfPages(adjastedCount);

            try {
                dictionariesApi.getAll({ page: currentPage, size: pageSize })
                    .then(dictionaries => {
                        setDictionaries(dictionaries);
                    });
            }
            catch (err) {
                showError(err, pMsgs);
            }
        };

        initPage()
            .then(() => {
                setLoading(false);
            })
            .catch((err) => {
                showError(err, pMsgs);
            });
    }, [currentPage, countOfPages, dictionaries.length]);

    return (
        <>
            {loading ? <PageLoader /> :
                (
                    <div className={styles.pageContainer}>
                        {/* <div className={styles.headerContainer}>
                            <div className={styles.searchFieldContainer}>
                                <SearchField
                                    placeholder='search...'
                                />
                            </div>
                        </div> */}
                        <div className={styles.dictionariesContainer}>
                            {dictionaries.map(dictionary => (
                                <DictionaryCard
                                    key={dictionary.id}
                                    id={dictionary.id}
                                    author={
                                        {
                                            userName: auth.user?.userName ?? ''
                                        }
                                    }
                                    termsCount={dictionary.countOfTerms}
                                    created={dictionary.created}
                                    updated={dictionary.updated}
                                    isPublic={dictionary.isPublic}
                                    language={dictionary.targetLanguage}
                                    name={dictionary.name}
                                    progress={dictionary.progress}
                                    onDelete={handleDictionaryDeleted}
                                />
                            ))}
                            {
                                dictionaries.length < pageSize &&
                                <CreateCard onCreated={handleDictionaryCreated} />
                            }
                        </div>

                        <Pagination current={currentPage} countOfPages={countOfPages} />
                    </div>
                )}
        </>
    );
};

export default Dictionaries;