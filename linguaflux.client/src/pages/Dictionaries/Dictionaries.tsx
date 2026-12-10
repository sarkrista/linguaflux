import type React from "react";
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import dictionariesApi from "@/api/dictionaries";
import { PageLoader } from "@/components/PageLoader/PageLoader";
import { Pagination } from "@/components/Pagination/Pagination";
import { SearchField } from "@/components/SearchField/SearchField";
import { useAuth } from "@/hooks/useAuth";
import usePageTitle from "@/hooks/usePageTitle";
import usePopupMessages from "@/hooks/usePopupMessages";
import type { Dictionary } from "@/types/Dictionary";
import { PopupStatus } from "@/types/popup";
import { showError } from "@/utils/errorUtils";
import CreateCard from "./components/CreateCard";
import DictionaryCard from "./components/DictionaryCard";
import styles from "./Dictionaries.module.css";

interface Props {
	mode: "userDictionaries" | "publicDictionaries";
}

const Dictionaries: React.FC<Props> = ({ mode }) => {
	usePageTitle("Dictionaries");

	const pageSize = 8;

	const navigate = useNavigate();
	const location = useLocation();

	const auth = useAuth();
	const pMsgs = usePopupMessages();

	const searchParams = new URLSearchParams(location.search);
	const currentPage = parseInt(searchParams.get("page") ?? "1");

	const [loading, setLoading] = useState(true);
	const [dictionaries, setDictionaries] = useState<Dictionary[]>([]);
	const [countOfPages, setCountOfPages] = useState(0);

	const isPublicMode = mode === "publicDictionaries";

	const handleDictionaryCreated = (newDictionary: Dictionary) => {
		setDictionaries([...dictionaries, newDictionary]);

		pMsgs(
			`Dictionary ${newDictionary.name} was created successfully!`,
			PopupStatus.Success,
		);
	};

	const handleDictionaryDeleted = (id: number) => {
		const toDeleteDictionary = dictionaries.find((d) => d.id === id);
		if (toDeleteDictionary == null)
            return;

		setDictionaries((prevDictionaries) => {
			return prevDictionaries.filter((d) => d.id !== toDeleteDictionary.id);
		});

		pMsgs(
			`Dictionary ${toDeleteDictionary.name} was deleted successfully!`,
			PopupStatus.Success,
		);
	};

	useEffect(() => {
		const initPage = async () => {
			if (currentPage < 1) {
				navigate("/dictionaries?page=" + 1 + "&size=" + pageSize);
			}

			let countFromApi;

			if (isPublicMode) countFromApi = await dictionariesApi.countOfPublic();
			else countFromApi = await dictionariesApi.count();

			let adjastedCount = Math.ceil(countFromApi / pageSize);

			if (countFromApi % pageSize == 0) adjastedCount++;

			if (currentPage > adjastedCount) {
				navigate("/dictionaries?page=" + adjastedCount + "&size=" + pageSize);
			}

			setCountOfPages(adjastedCount);

			try {
				if (isPublicMode)
					dictionariesApi
						.getAllPublic({ page: currentPage, size: pageSize })
						.then((dictionaries) => {
							setDictionaries(dictionaries);
						});
				else
					dictionariesApi
						.getAll({ page: currentPage, size: pageSize })
						.then((dictionaries) => {
							setDictionaries(dictionaries);
						});
			} catch (err) {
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
			{loading ? (
				<PageLoader />
			) : (
				<div className={styles.pageContainer}>
					<div className={styles.headerContainer}>
						<div className={styles.searchFieldContainer}>
							<SearchField placeholder="search..." />
						</div>
					</div>
					<div className={styles.dictionariesContainer}>
						{dictionaries.map((dictionary) => (
							<DictionaryCard
								mode={mode}
								key={dictionary.id}
								id={dictionary.id}
								author={dictionary.author}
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
						{dictionaries.length < pageSize && mode == "userDictionaries" && (
							<CreateCard onCreated={handleDictionaryCreated} />
						)}
					</div>

					<Pagination current={currentPage} countOfPages={countOfPages} />
				</div>
			)}
		</>
	);
};

export default Dictionaries;
