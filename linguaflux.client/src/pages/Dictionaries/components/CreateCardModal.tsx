import type React from "react";
import { useEffect, useState } from "react";
import { create } from "@/api/dictionaries";
import Checkbox from "@/components/Checkbox/Checkbox";
import { Entry, EntryType } from "@/components/Entry/Entry";
import modalStyles from "@/components/Modal/Modal.module.css";
import { Select } from "@/components/Select/Select";
import Tooltip from "@/components/Tooltip/Tooltip";
import { useModal } from "@/hooks/useModal";
import usePopupMessages from "@/hooks/usePopupMessages";
import {
	type CreateDictionaryRequest,
	type Dictionary,
	type LanguageCode,
	Languages,
} from "@/types/Dictionary";
import { showError } from "@/utils/errorUtils";
import styles from "./CreateCardModal.module.css";

interface Props {
	onClose: (dictionary: Dictionary) => void;
}

const CreateCardModal: React.FC<Props> = ({ onClose }: Props) => {
	const [name, setName] = useState("");
	const [accessibility, setAccessibility] = useState(false);
	const [language, setLanguage] = useState<LanguageCode | null>(null);

	const modal = useModal();
	const pMsgs = usePopupMessages();

	const createDictionary = async (): Promise<Dictionary | null> => {
		const dictionaryDto: CreateDictionaryRequest = {
			isPublic: accessibility,
			name: name,
			targetLanguage: language,
		};

		try {
			const data = await create(dictionaryDto);
			return data;
		} catch (err) {
			showError(err, pMsgs);
		}

		return null;
	};

	useEffect(() => {
		modal.setTitle("New Dictionary");
		modal.setIcon("📘✨");

		modal.setAccept(async () => {
			modal.block("creating...");

			try {
				const newDictionary = await createDictionary();

				if (newDictionary != null) onClose(newDictionary);
			} catch (err) {
				showError(err, pMsgs);
			} finally {
				modal.unblock();
				modal.close();
			}
		});
	}, [name, accessibility, language]);

	const handleLanguageChange = (value: string | null) => {
		setLanguage(value as LanguageCode);
	};

	const languageOptions = Object.keys(Languages).map((key) => ({
		label: Languages[key as keyof typeof Languages].label,
		value: Languages[key as keyof typeof Languages].html,
	}));

	return (
		<form className={styles.modalContainer}>
			<div className={modalStyles.row}>
				<Entry
					style={{
						margin: "0",
					}}
					label="Title"
					value={name}
					error=""
					onBlur={() => {}}
					onChange={setName}
					type={EntryType.text}
				/>
			</div>
			<div className={modalStyles.row}>
				<label>Target Language:</label>
				<Tooltip content={"For navigation purposes only."}>
					<Select
						selected={language}
						values={languageOptions}
						placeholder="Choose a language"
						onChange={handleLanguageChange}
					/>
				</Tooltip>
			</div>
			<div className={modalStyles.row}>
				<label>Accessibility:</label>
				<Tooltip content="Make your dictionary visible to any user or guest.">
					<Checkbox
						text="Public"
						isChecked={accessibility}
						onChange={setAccessibility}
					/>
				</Tooltip>
			</div>
		</form>
	);
};

export default CreateCardModal;
