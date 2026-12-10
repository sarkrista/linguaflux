import React, { type MouseEventHandler, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useModal } from "@/hooks/useModal";
import usePopupMessages from "@/hooks/usePopupMessages";
import {
	type LanguageCode,
	Languages,
	type PatchDictionaryRequest,
} from "@/types/Dictionary";
import { PopupStatus } from "@/types/popup";
import type { Author } from "@/types/User";
import styles from "./DictionaryCard.module.css";
import NotesModal from "./NotesModal";
import SettingsModal from "./SettingsModal";

export interface Props {
	mode: "userDictionaries" | "publicDictionaries";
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

const DictionaryCard: React.FC<Props> = (props: Props) => {
	const navigate = useNavigate();
	const modal = useModal();
	const pMsgs = usePopupMessages();

	const isPublicMode = props.mode == "publicDictionaries";

	const [dictionaryData, setDictionaryData] = useState(props);

	const handleProperties: MouseEventHandler<HTMLButtonElement> = async (e) => {
		e.stopPropagation();

		const saved = await modal.open<PatchDictionaryRequest | null>((close) => (
			<SettingsModal
				id={props.id}
				onDeleted={props.onDelete}
				patchData={{
					name: dictionaryData.name,
					isPublic: dictionaryData.isPublic,
					targetLanguage: dictionaryData.language,
				}}
				onClose={close}
				mode={props.mode}
			/>
		));

		if (saved) {
			setDictionaryData({
				...dictionaryData,
				name: saved.name ?? dictionaryData.name,
				isPublic: saved.isPublic ?? dictionaryData.isPublic,
				language: saved.targetLanguage,
				updated: new Date(),
			});
		}
	};

	const handleNotes: MouseEventHandler<HTMLButtonElement> = async (e) => {
		e.stopPropagation();

		await modal.open<boolean>((close) => (
			<NotesModal dictionaryId={props.id} onClose={close} />
		));
	};

	const startTraining = (e: React.MouseEvent<HTMLButtonElement>) => {
		e.stopPropagation();

		if (props.termsCount < 1) {
			pMsgs("Dictionary doesn't contain any term!", PopupStatus.Error);
			return;
		}

		navigate(`/practice/${props.id}`);
	};

	const navigateToTerms = () => {
		navigate(`/dictionaries/${props.id}`);
	};

	const formatTime = (date: Date): string => {
		return Intl.DateTimeFormat("en-US", {
			year: "numeric",
			month: "2-digit",
			day: "2-digit",
			hour: "2-digit",
			minute: "2-digit",
		}).format(date);
	};

	return (
		<div onClick={navigateToTerms} className={styles.cardContainer}>
			<div className={styles.cardContent}>
				<div className={styles.cardHeader}>
					<div className={styles.cardTitle}>
						<label className={styles.title}>{dictionaryData.name}</label>
						{isPublicMode ? (
							<label
								className={`${styles.accessibility} ${true ? styles.subscribed : styles.unsubscribed}`}
							>
								{"subscribed"}
							</label>
						) : (
							<label
								className={`${styles.accessibility} ${dictionaryData.isPublic ? styles.public : styles.private}`}
							>
								{dictionaryData.isPublic ? "public" : "private"}
							</label>
						)}
					</div>
					<div className={styles.optionsContainer}>
						<button onClick={handleProperties} className={styles.propertiesBtn}>
							⚙️
						</button>
						{!isPublicMode && (
							<button onClick={handleNotes} className={styles.notesBtn}>
								📌
							</button>
						)}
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
					{dictionaryData.language != null && (
						<div className={styles.row}>
							<span>Language</span>
							<span>{Languages[dictionaryData.language]?.label}</span>
						</div>
					)}
					<div className={styles.row}>
						<span>Progress</span>
						<progress
							className={styles.progress}
							value={props.progress ?? 0}
							max={100}
						/>
					</div>
				</div>
			</div>
			{isPublicMode ? (
				<button className={styles.cardTrainBtn} onClick={startTraining}>
					Subscribe
				</button>
			) : (
				<button className={styles.cardTrainBtn} onClick={startTraining}>
					Train
				</button>
			)}
		</div>
	);
};

export default DictionaryCard;
