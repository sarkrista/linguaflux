import type React from "react";
import { Link } from "react-router-dom";
import usePageTitle from "@/hooks/usePageTitle";
import styles from "./PageNotFound.module.css";

const PageNotFound: React.FC = () => {
	usePageTitle("Dictionary");

	return (
		<div className={styles.container}>
			<label>Page Not Found</label>
			<Link to="/">Back To Home</Link>
		</div>
	);
};

export default PageNotFound;
