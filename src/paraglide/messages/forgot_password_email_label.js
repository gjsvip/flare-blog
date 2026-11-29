/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Forgot_Password_Email_LabelInputs */

const zh_forgot_password_email_label = /** @type {(inputs: Forgot_Password_Email_LabelInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`注册邮箱`)
};

const en_forgot_password_email_label = /** @type {(inputs: Forgot_Password_Email_LabelInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Registered Email`)
};

/**
* | output |
* | --- |
* | "Registered Email" |
*
* @param {Forgot_Password_Email_LabelInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const forgot_password_email_label = /** @type {((inputs?: Forgot_Password_Email_LabelInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Forgot_Password_Email_LabelInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_forgot_password_email_label(inputs)
	return zh_forgot_password_email_label(inputs)
});