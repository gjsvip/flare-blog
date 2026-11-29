/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Login_Toast_Send_FailedInputs */

const zh_login_toast_send_failed = /** @type {(inputs: Login_Toast_Send_FailedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`发送失败，请稍后重试`)
};

const en_login_toast_send_failed = /** @type {(inputs: Login_Toast_Send_FailedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Failed to send, please try again later`)
};

/**
* | output |
* | --- |
* | "Failed to send, please try again later" |
*
* @param {Login_Toast_Send_FailedInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const login_toast_send_failed = /** @type {((inputs?: Login_Toast_Send_FailedInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Login_Toast_Send_FailedInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_login_toast_send_failed(inputs)
	return zh_login_toast_send_failed(inputs)
});