import type React from "react";
import { useAuth } from "@/hooks/useAuth";
import Auth from "./Auth/Auth";
import Dictionaries from "./Dictionaries/Dictionaries";

const RootPage: React.FC = () => {
	const auth = useAuth();

	return auth.isAuth ? <Dictionaries /> : <Auth />;
};

export default RootPage;
