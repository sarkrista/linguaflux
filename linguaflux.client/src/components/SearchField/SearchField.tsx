import type React from "react";
import { Entry, EntryType } from "../Entry/Entry";
import styles from "./SearchField.module.css";

interface EntryProps {
	text?: string;
	placeholder?: string;
}

const SearchField: React.FC<EntryProps> = ({ text, placeholder }) => {
	return (
		<div
			style={{
				display: "flex",
				alignItems: "center",
				justifyContent: "start",
				backgroundColor: "#8882",
			}}
		>
			<Entry
				value={text ?? ""}
				error=""
				placeholder={placeholder}
				onBlur={() => {}}
				onChange={() => {}}
				type={EntryType.text}
			/>
			<button className={styles.searchBtn}>🔍</button>
		</div>
	);
};

export { EntryType, SearchField };
