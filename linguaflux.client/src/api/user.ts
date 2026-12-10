import { HTTP_METHOD } from "@/types/api";
import { request } from "./apiService";

export async function changeUserName(newUserName: string): Promise<boolean> {
	const url = "/user/changeUserName";

	const json = await request<boolean>(url, true, {
		method: HTTP_METHOD.PATCH,
		body: JSON.stringify({ newUserName: newUserName }),
	});

	return json ?? false;
}

export async function changeEmail(newEmail: string): Promise<boolean> {
	const url = "/user/changeEmail";

	const json = await request<boolean>(url, true, {
		method: HTTP_METHOD.PATCH,
		body: JSON.stringify({ newEmail: newEmail }),
	});

	return json ?? false;
}

export async function confirmEmail(): Promise<boolean> {
	const url = "/user/confirmEmail";

	const json = await request<boolean>(url, true, {
		method: HTTP_METHOD.POST,
	});

	return json ?? false;
}

export async function subscribeOnEmailNotify(): Promise<boolean> {
	const url = "/user/subscribeOnNotify";

	const json = await request<boolean>(url, true, {
		method: HTTP_METHOD.POST,
	});

	return json ?? false;
}

export async function unsubscribeFromEmailNotify(): Promise<boolean> {
	const url = "/user/unsubscribeFromNotify";

	const json = await request<boolean>(url, true, {
		method: HTTP_METHOD.POST,
	});

	return json ?? false;
}

export async function changePassword(
	oldPass: string,
	newPass: string,
): Promise<boolean> {
	const url = "/user/changePassword";

	const json = await request<boolean>(url, true, {
		method: HTTP_METHOD.PATCH,
		body: JSON.stringify({
			oldPassword: oldPass,
			newPassword: newPass,
		}),
	});

	return json ?? false;
}

export async function restorePassword(email: string): Promise<boolean> {
	const url = "/user/restorePassword";

	const json = await request<boolean>(url, true, {
		method: HTTP_METHOD.POST,
		body: JSON.stringify({
			email: email,
		}),
	});

	return json ?? false;
}

export async function deleteAccount(): Promise<boolean> {
	const url = "/user/delete";

	const json = await request<boolean>(url, true, {
		method: HTTP_METHOD.POST,
	});

	return json ?? false;
}

export default {
	changeUserName,
	changeEmail,
	confirmEmail,
	subscribeOnEmailNotify,
	unsubscribeFromEmailNotify,
	changePassword,
	restorePassword,
	deleteAccount,
};
