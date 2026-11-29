/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Forgot_Password_Toast_SentInputs */

const zh_forgot_password_toast_sent = /** @type {(inputs: Forgot_Password_Toast_SentInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`重置邮件已发送`)
};

const en_forgot_password_toast_sent = /** @type {(inputs: Forgot_Password_Toast_SentInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Reset Email Sent`)
};

/**
* | output |
* | --- |
* | "Reset Email Sent" |
*
* @param {Forgot_Password_Toast_SentInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const forgot_password_toast_sent = /** @type {((inputs?: Forgot_Password_Toast_SentInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Forgot_Password_Toast_SentInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_forgot_password_toast_sent(inputs)
	return zh_forgot_password_toast_sent(inputs)
});