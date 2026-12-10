import type React from "react";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getById, getTerms, patchTerms } from "@/api/dictionaries";
import { useAuth } from "@/hooks/useAuth";
import usePageTitle from "@/hooks/usePageTitle";
import usePopupMessages from "@/hooks/usePopupMessages";
import type { Term } from "@/types/Dictionary";
import { PopupStatus } from "@/types/popup";
import { showError } from "@/utils/errorUtils";
import TermCard from "./components/TermCard";
import styles from "./Dictionary.module.css";

const Dictionary: React.FC = () => {
	usePageTitle("Dictionary");

	const auth = useAuth();
	const { dictionaryId } = useParams();
	const [terms, setTerms] = useState<Term[]>([]);
	const [dictionaryName, setDictionaryName] = useState("");
	const [isReadOnly, setIsReadOnly] = useState(true);
	const pMsgs = usePopupMessages();

	useEffect(() => {
		const init = async () => {
			const id = Number(dictionaryId);
			var dictionaryData = await getById(id);
			var data = await getTerms(id);

			setTerms(data);
			setDictionaryName(dictionaryData?.name ?? "");
			setIsReadOnly(dictionaryData?.author === auth.user?.userName);

			pMsgs("Loaded", PopupStatus.Info);
		};

		init();
	}, []);

	const saveData = async () => {
		try {
			await patchTerms(Number(dictionaryId), {
				terms: terms,
			});
            
			pMsgs("Terms saved!", PopupStatus.Success);
		} catch (err) {
			showError(err, pMsgs);
		}
	};

	const handleDelete = (term: Term) => {
		setTerms((prevTerms) => {
			return prevTerms.filter((t) => t.renderKey !== term.renderKey);
		});
	};

	const handleChange = (updatedTerm: Term) => {
		setTerms((prev) =>
			prev.map((t) =>
				t.renderKey === updatedTerm.renderKey ? updatedTerm : t,
			),
		);
	};

	const handleCreate = () => {
		setTerms([
			...terms,
			{
				value: "",
				definition: "",
				example: "",
				translation: "",
				renderKey: crypto.randomUUID(),
			},
		]);
	};

	return (
		<>
			{!isReadOnly && (
				<div className={styles.sidebar}>
					<label className={styles.sidebarTitle}>{dictionaryName}</label>
					<button onClick={saveData}>Save</button>
				</div>
			)}
			<div className={styles.pageContainer}>
				{terms.map((term) => (
					<TermCard
						isReadOnly={isReadOnly}
						key={term.renderKey}
						term={term}
						onDelete={handleDelete}
						onChange={handleChange}
					/>
				))}
				{!isReadOnly && (
					<button className={styles.createTermButton} onClick={handleCreate}>
						+ New Term
					</button>
				)}
			</div>
		</>
	);
};

export default Dictionary;
