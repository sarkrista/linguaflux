import type React from "react";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getTerms } from "@/api/dictionaries";
import { Entry, EntryType } from "@/components/Entry/Entry";
import usePageTitle from "@/hooks/usePageTitle";
import usePopupMessages from "@/hooks/usePopupMessages";
import type { Term } from "@/types/Dictionary";
import { PopupStatus } from "@/types/popup";
import styles from "./ResultsScreen.module.css";

interface Props {
	timePassed: string;
	learnedPercentage: number;
	learnedIncrease: number;
	practiceRating: number;
	termsCount: number;
	answeredCorrect: number;
	answeredTypos: number;
	answeredWrong: number;
	visible: (value: boolean) => void;
}

const ResultsScreen: React.FC<Props> = ({
	timePassed,
	learnedPercentage,
	learnedIncrease,
	practiceRating,
	termsCount,
	answeredCorrect,
	answeredTypos,
	answeredWrong,
	visible,
}) => {
	usePageTitle("Results");

	const navigate = useNavigate();

	return (
		<div className={styles.pageContainer}>
			<label
				style={{
					fontSize: "32px",
					alignSelf: "center",
					marginBottom: "25px",
					textShadow: "0 0 2px var(--primary-color)",
				}}
			>
				Practice Results
			</label>
			<label>Time Passed: {timePassed}</label>
			<label>
				Dictionary Learned: {learnedPercentage}%{" "}
				<span
					style={{
						// color: '#050'
						color: "#afa",
					}}
				>
					(+ {learnedIncrease}%)
				</span>
			</label>
			<label>Practice Rating: {practiceRating} / 5.0</label>

			<label>Terms count: {termsCount}</label>
			<div
				style={{
					display: "grid",
					gridTemplateColumns: "1fr 1fr",
					justifyItems: "start",
					gap: "10px",
				}}
			>
				<label
					style={{
						gridColumn: 1,
					}}
				>
					Correct answers:
				</label>
				<span
					className={styles.correctAnswer}
					style={{
						// color: '#afa',
						// color: '#050'
						gridColumn: 2,
					}}
				>
					{answeredCorrect}
				</span>
				<label
					style={{
						gridColumn: 1,
					}}
				>
					Typos:
				</label>
				<span
					className={styles.typoAnswer}
					style={{
						// color: '#ffa',
						// color: '#550'
						gridColumn: 2,
					}}
				>
					{answeredTypos}
				</span>
				<label
					style={{
						gridColumn: 1,
					}}
				>
					Wrong answers:
				</label>
				<span
					className={styles.wrongAnswer}
					style={{
						// color: '#faa',
						// color: '#500'
						gridColumn: 2,
					}}
				>
					{answeredWrong}
				</span>
			</div>

			<div
				style={{
					display: "flex",
					gap: "5px",
					justifyContent: "end",
					width: "100%",
					marginTop: "25px",
				}}
			>
				<button
					onClick={() => {
						visible(false);
					}}
				>
					Review
				</button>
				<button
					onClick={() => {
						navigate("/", {
							replace: true,
						});
					}}
					style={{
						borderColor: "var(--primary-color)",
					}}
				>
					Finish
				</button>
			</div>
		</div>
	);
};

export default ResultsScreen;
