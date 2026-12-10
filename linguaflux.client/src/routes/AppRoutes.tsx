import { Route, Routes } from "react-router-dom";
import { Layout } from "@/components/Layout/Layout";
import Auth from "@/pages/Auth/Auth";
import Dictionaries from "@/pages/Dictionaries/Dictionaries";
import Dictionary from "@/pages/Dictionary/Dictionary";
import PageNotFound from "@/pages/PageNotFound/PageNotFound";
import Practice from "@/pages/Practice/Practice";
import RootPage from "@/pages/RootPage";
import UserSettings from "@/pages/UserSettings/UserSettings";
import { AuthProvider } from "@/providers/AuthProvider";
import PrivateRoute from "./PrivateRoute";
import PublicRoute from "./PublicRoute";
import "../App.css";

function AppRoutes() {
	return (
		<AuthProvider>
			<Layout>
				<Routes>
					<Route>
						<Route path="*" element={<PageNotFound />} />
					</Route>
					<Route>
						<Route path="/" element={<RootPage />} />
					</Route>
					<Route element={<PublicRoute />}>
						<Route path="/auth" element={<Auth />} />
					</Route>
					<Route element={<PrivateRoute />}>
						<Route
							path="/dictionaries"
							element={<Dictionaries mode="userDictionaries" />}
						/>
					</Route>
					<Route element={<PrivateRoute />}>
						<Route
							path="/public-dictionaries"
							element={<Dictionaries mode="publicDictionaries" />}
						/>
					</Route>
					<Route element={<PrivateRoute />}>
						<Route
							path="/dictionaries/:dictionaryId"
							element={<Dictionary />}
						/>
					</Route>
					<Route element={<PrivateRoute />}>
						<Route path="/practice/:dictionaryId" element={<Practice />} />
					</Route>
					<Route element={<PrivateRoute />}>
						<Route path="/settings" element={<UserSettings />} />
					</Route>
				</Routes>
			</Layout>
		</AuthProvider>
	);
}

export default AppRoutes;
