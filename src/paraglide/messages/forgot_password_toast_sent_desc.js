/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Forgot_Password_Toast_Sent_DescInputs */

const zh_forgot_password_toast_sent_desc = /** @type {(inputs: Forgot_Password_Toast_Sent_DescInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`请检查你的收件箱以获取重置链接。`)
};

const en_forgot_password_toast_sent_desc = /** @type {(inputs: Forgot_Password_Toast_Sent_DescInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Please check your inbox for the reset link.`)
};

/**
* | output |
* | --- |
* | "Please check your inbox for the reset link." |
*
* @param {Forgot_Password_Toast_Sent_DescInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const forgot_password_toast_sent_desc = /** @type {((inputs?: Forgot_Password_Toast_Sent_DescInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Forgot_Password_Toast_Sent_DescInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_forgot_password_toast_sent_desc(inputs)
	return zh_forgot_password_toast_sent_desc(inputs)
});