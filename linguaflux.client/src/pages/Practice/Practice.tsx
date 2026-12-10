import type React from "react";
import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getTerms } from "@/api/dictionaries";
import { Entry, EntryType } from "@/components/Entry/Entry";
import usePageTitle from "@/hooks/usePageTitle";
import usePopupMessages from "@/hooks/usePopupMessages";
import type { Term } from "@/types/Dictionary";
import { PopupStatus } from "@/types/popup";
import ResultsScreen from "./components/ResultsScreen";
import styles from "./Practice.module.css";

interface PracticeTask {
	question: string;
	answer: string;
	status: TaskAnswerStatus;
}

interface PracticeResult {
	practiceType: PracticeMode;
	tasks: PracticeTask[];
}

enum PracticeMode {
	ByDefinition,
	ByTranslation,
	ByExample,
}

enum TaskAnswerStatus {
	Correct,
	Typo,
	Incorrect,
}

const Practice: React.FC = () => {
	usePageTitle("Practice");

	const inputRef = useRef<HTMLInputElement>(null);

	const navigate = useNavigate();
	const pMsgs = usePopupMessages();
	const { dictionaryId } = useParams();

	const [completed, setCompleted] = useState(false);

	const [showResultsScreen, setShowResultScreen] = useState(false);

	const [practiceResult, setPracticeResult] = useState<PracticeResult>({
		practiceType: PracticeMode.ByDefinition,
		tasks: [],
	});

	const [answer, setAnswer] = useState("");
	const [index, setIndex] = useState(0);
	const [terms, setTerms] = useState<Term[]>([]);

	useEffect(() => {
		const initPracticeData = async () => {
			var data = await getTerms(Number(dictionaryId));
			setTerms(data);
		};

		const initSession = () => {
			if (!sessionStorage.getItem("practiceStartTime")) {
				const now = new Date().toISOString();
				sessionStorage.setItem("practiceStartTime", now);
			}
		};

		initSession();
		initPracticeData();
	}, []);

	const practiceCompleted = () => {
		pMsgs("Completed!", PopupStatus.Success);

		if (!sessionStorage.getItem("practiceFinishTime")) {
			const now = new Date().toISOString();
			sessionStorage.setItem("practiceFinishTime", now);
		}

		setShowResultScreen(true);
		setCompleted(true);
		setIndex(terms.length - 1);
	};

	const [quitConfirmed, setQuitConfirmed] = useState(false);

	const handleAnswer = () => {
		if (!answer.trim()) {
			pMsgs("Type the answer in text input below", PopupStatus.Error);
			return;
		}

		const correctValue = terms[index]?.value;
		let status: TaskAnswerStatus;
		let msg: string;
		let popupStatus: PopupStatus;

		if (answer.trim() === correctValue) {
			status = TaskAnswerStatus.Correct;
			msg = "Correct!";
			popupStatus = PopupStatus.Success;
		} else if (levenshtein(answer, correctValue) < 2) {
			status = TaskAnswerStatus.Typo;
			msg = "Typo!";
			popupStatus = PopupStatus.Warning;
		} else {
			status = TaskAnswerStatus.Incorrect;
			msg = "Wrong answer!";
			popupStatus = PopupStatus.Error;
		}

		pMsgs(msg, popupStatus);

		setPracticeResult((prev) => ({
			...prev,
			tasks: [
				...prev.tasks,
				{
					question: correctValue,
					answer: answer.trim(),
					status,
				},
			],
		}));

		setAnswer("");
		if (index >= terms.length - 1) {
			practiceCompleted();
		} else {
			setIndex(index + 1);
		}
	};

	const getAnswerFeedback = (status: TaskAnswerStatus) => {
		switch (status) {
			case TaskAnswerStatus.Correct:
				return { text: "Correct", color: "#0f0" };
			case TaskAnswerStatus.Typo:
				return { text: "Typo", color: "#ff0" };
			case TaskAnswerStatus.Incorrect:
				return { text: "Wrong", color: "#f00" };
			default:
				return { text: "", color: "#fff" };
		}
	};

	return (
		<>
			{completed && showResultsScreen ? (
				<ResultsScreen
					timePassed="03:36"
					learnedPercentage={60}
					learnedIncrease={3}
					practiceRating={4.96}
					termsCount={terms.length}
					answeredCorrect={
						practiceResult.tasks.filter(
							(el) => el.status == TaskAnswerStatus.Correct,
						).length
					}
					answeredTypos={
						practiceResult.tasks.filter(
							(el) => el.status == TaskAnswerStatus.Typo,
						).length
					}
					answeredWrong={
						practiceResult.tasks.filter(
							(el) => el.status == TaskAnswerStatus.Incorrect,
						).length
					}
					visible={setShowResultScreen}
				/>
			) : (
				<div className={styles.pageContainer}>
					{completed ? (
						<button
							className={styles.endTraining}
							style={{
								borderColor: "var(--primary-color)",
							}}
							onClick={() => {
								setShowResultScreen(true);
							}}
						>
							Back To Results
						</button>
					) : (
						<button
							className={styles.endTraining}
							onClick={() => {
								if (completed) {
									navigate("/");
									return;
								}

								if (!quitConfirmed) {
									pMsgs("Lesson progress will be lost!", PopupStatus.Warning);
									setQuitConfirmed(true);
									return;
								}

								navigate("/");
							}}
							onBlur={() => {
								setQuitConfirmed(false);
							}}
						>
							{quitConfirmed ? "Confirm Quit?" : "End Practice"}
						</button>
					)}
					<div
						style={{
							display: "flex",
							flexDirection: "column",
						}}
					>
						<label>
							Task: {Math.min(index + 1, terms.length)} / {terms.length}
						</label>
						<progress
							value={completed ? index + 1 : index}
							max={terms.length}
							className={styles.progress}
						/>
					</div>

					{completed && (
						<div>
							{practiceResult.tasks[index] &&
								(() => {
									const feedback = getAnswerFeedback(
										practiceResult.tasks[index].status,
									);
									return (
										<p style={{ color: feedback.color }}>{feedback.text}</p>
									);
								})()}
							<p>Right answer: {terms[index]?.value}</p>
						</div>
					)}

					<div className={styles.questionContainer}>
						<label>
							<b
								style={{
									fontWeight: "bold",
								}}
							>
								Definition:
							</b>{" "}
							{terms[index]?.definition}
						</label>
						<Entry
							disabled={completed}
							style={{
								width: "50%",
							}}
							error=""
							value={completed ? practiceResult.tasks[index]?.answer : answer}
							placeholder="answer"
							onChange={setAnswer}
							type={EntryType.text}
						/>
					</div>
					{completed ? (
						<div className={styles.controlsPanel}>
							<button
								onClick={() => {
									if (index == 0)
                                        return;
									setIndex(index - 1);
								}}
							>
								Previous
							</button>
							<button
								onClick={() => {
									if (index == terms.length - 1)
                                        return;
									setIndex(index + 1);
								}}
							>
								Next
							</button>
						</div>
					) : (
						<button className={styles.answerButton} onClick={handleAnswer}>
							Answer
						</button>
					)}
				</div>
			)}
		</>
	);
};

function levenshtein(a: string, b: string) {
	a = a.toLowerCase().trim();
	b = b.toLowerCase().trim();

	const matrix = Array.from({ length: a.length + 1 }, () =>
		new Array(b.length + 1).fill(0),
	);

	for (let i = 0; i <= a.length; i++) matrix[i][0] = i;
	for (let j = 0; j <= b.length; j++) matrix[0][j] = j;

	for (let i = 1; i <= a.length; i++) {
		for (let j = 1; j <= b.length; j++) {
			const cost = a[i - 1] === b[j - 1] ? 0 : 1;

			matrix[i][j] = Math.min(
				matrix[i - 1][j] + 1,
				matrix[i][j - 1] + 1,
				matrix[i - 1][j - 1] + cost,
			);
		}
	}

	return matrix[a.length][b.length];
}

export default Practice;
