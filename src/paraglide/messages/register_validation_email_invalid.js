/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Register_Validation_Email_InvalidInputs */

const zh_register_validation_email_invalid = /** @type {(inputs: Register_Validation_Email_InvalidInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`请输入有效的邮箱地址`)
};

const en_register_validation_email_invalid = /** @type {(inputs: Register_Validation_Email_InvalidInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Please enter a valid email address`)
};

/**
* | output |
* | --- |
* | "Please enter a valid email address" |
*
* @param {Register_Validation_Email_InvalidInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const register_validation_email_invalid = /** @type {((inputs?: Register_Validation_Email_InvalidInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Register_Validation_Email_InvalidInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_register_validation_email_invalid(inputs)
	return zh_register_validation_email_invalid(inputs)
});