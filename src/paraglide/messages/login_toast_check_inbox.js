/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Login_Toast_Check_InboxInputs */

const zh_login_toast_check_inbox = /** @type {(inputs: Login_Toast_Check_InboxInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`请查收验证邮件并点击链接完成激活`)
};

const en_login_toast_check_inbox = /** @type {(inputs: Login_Toast_Check_InboxInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Please check your inbox and click the link to activate your account`)
};

/**
* | output |
* | --- |
* | "Please check your inbox and click the link to activate your account" |
*
* @param {Login_Toast_Check_InboxInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const login_toast_check_inbox = /** @type {((inputs?: Login_Toast_Check_InboxInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Login_Toast_Check_InboxInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_login_toast_check_inbox(inputs)
	return zh_login_toast_check_inbox(inputs)
});