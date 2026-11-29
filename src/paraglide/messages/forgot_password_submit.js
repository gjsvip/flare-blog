/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Forgot_Password_SubmitInputs */

const zh_forgot_password_submit = /** @type {(inputs: Forgot_Password_SubmitInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`发送重置链接`)
};

const en_forgot_password_submit = /** @type {(inputs: Forgot_Password_SubmitInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Send Reset Link`)
};

/**
* | output |
* | --- |
* | "Send Reset Link" |
*
* @param {Forgot_Password_SubmitInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const forgot_password_submit = /** @type {((inputs?: Forgot_Password_SubmitInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Forgot_Password_SubmitInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_forgot_password_submit(inputs)
	return zh_forgot_password_submit(inputs)
});