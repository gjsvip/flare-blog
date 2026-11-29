/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Verify_Email_Error_TitleInputs */

const zh_verify_email_error_title = /** @type {(inputs: Verify_Email_Error_TitleInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`验证失败`)
};

const en_verify_email_error_title = /** @type {(inputs: Verify_Email_Error_TitleInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Verification Failed`)
};

/**
* | output |
* | --- |
* | "Verification Failed" |
*
* @param {Verify_Email_Error_TitleInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const verify_email_error_title = /** @type {((inputs?: Verify_Email_Error_TitleInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Verify_Email_Error_TitleInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_verify_email_error_title(inputs)
	return zh_verify_email_error_title(inputs)
});