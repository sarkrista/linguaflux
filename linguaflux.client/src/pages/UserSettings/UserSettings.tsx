import type React from "react";
import { useEffect, useState } from "react";
import { changeUserName } from "@/api/user";
import Checkbox from "@/components/Checkbox/Checkbox";
import { Entry, EntryType } from "@/components/Entry/Entry";
import Tooltip from "@/components/Tooltip/Tooltip";
import { useAuth } from "@/hooks/useAuth";
import { useModal } from "@/hooks/useModal";
import usePopupMessages from "@/hooks/usePopupMessages";
import { PopupStatus } from "@/types/popup";
import ConfirmDeleteModal from "./components/ConfirmDeleteModal";
import styles from "./UserSettings.module.css";

const UserSettings: React.FC = () => {
	const auth = useAuth();
	const modal = useModal();
	const pMsgs = usePopupMessages();

	const [userName, setUserName] = useState("");
	const [email, setEmail] = useState("");
	const [oldPassword, setOldPassword] = useState("");
	const [newPassword, setNewPassword] = useState("");
	const [useNotification, setUseNotification] = useState(false);

	const handleChangeUserName = async () => {
		const res = await changeUserName(userName);

		if (res) pMsgs("Username changed!", PopupStatus.Success);
		else pMsgs("error", PopupStatus.Error);
	};

	const handleChangeEmail = async () => {
		// dictionaries.changeEmail(newEmail);
	};

	const handleConfirmEmail = async () => {
		// TODO: send a confirmation letter
		// dictionaries.confirmEmail();
	};

	const handleNotificationChange = async (value: boolean) => {
		if (value) {
			pMsgs("Subscribed to email notifications!", PopupStatus.Success);
			setUseNotification(value);
		} else {
			pMsgs("Unsubscribed from email notifications!", PopupStatus.Success);
			setUseNotification(value);
		}
	};

	const handleChangePassword = async () => {
		if (oldPassword !== newPassword) {
			pMsgs("Passwords should be equal!", PopupStatus.Error);
			return;
		}
	};

	const handleAccountDelete = async () => {
		await modal.open<boolean>((close) => (
			<ConfirmDeleteModal onClose={close} />
		));
	};

	useEffect(() => {
		setUserName(auth.user?.userName ?? "");
		setEmail(auth.user?.email ?? "");
	}, []);

	return (
		<div className={styles.pageContainer}>
			<div>👤 {auth.user?.userName}</div>
			<div>
				<Entry
					value={userName}
					onChange={setUserName}
					error={""}
					label="Username"
					type={EntryType.text}
				/>
				<button onClick={handleChangeUserName}>Change Username</button>
			</div>
			<div>
				<Entry
					value={email}
					onChange={setEmail}
					error={""}
					label="Email"
					type={EntryType.email}
				/>
				<button>Change Email</button>

				{true ? (
					<button>Confirm Email</button>
				) : (
					<button disabled>Confirmed</button>
				)}
				<div>
					<Tooltip content="Receive reminders on email.">
						<Checkbox
							isChecked={useNotification}
							onChange={handleNotificationChange}
							text="Use Notification"
						/>
					</Tooltip>
				</div>
			</div>
			<div>
				<Entry
					value={oldPassword}
					onChange={setOldPassword}
					error={""}
					label="Old Password"
					type={EntryType.password}
				/>
				<Entry
					value={newPassword}
					onChange={setNewPassword}
					error={""}
					label="New Password"
					type={EntryType.password}
				/>
				<button onClick={handleChangePassword}>Change Password</button>
			</div>
			<button className={styles.deleteButton} onClick={handleAccountDelete}>
				Delete Account
			</button>
		</div>
	);
};

export default UserSettings;
