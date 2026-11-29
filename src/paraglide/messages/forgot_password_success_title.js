/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Forgot_Password_Success_TitleInputs */

const zh_forgot_password_success_title = /** @type {(inputs: Forgot_Password_Success_TitleInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`查收重置邮件`)
};

const en_forgot_password_success_title = /** @type {(inputs: Forgot_Password_Success_TitleInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Check Your Email`)
};

/**
* | output |
* | --- |
* | "Check Your Email" |
*
* @param {Forgot_Password_Success_TitleInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const forgot_password_success_title = /** @type {((inputs?: Forgot_Password_Success_TitleInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Forgot_Password_Success_TitleInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_forgot_password_success_title(inputs)
	return zh_forgot_password_success_title(inputs)
});