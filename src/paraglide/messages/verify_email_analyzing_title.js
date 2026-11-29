/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Verify_Email_Analyzing_TitleInputs */

const zh_verify_email_analyzing_title = /** @type {(inputs: Verify_Email_Analyzing_TitleInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`正在验证邮箱`)
};

const en_verify_email_analyzing_title = /** @type {(inputs: Verify_Email_Analyzing_TitleInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Verifying Email`)
};

/**
* | output |
* | --- |
* | "Verifying Email" |
*
* @param {Verify_Email_Analyzing_TitleInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const verify_email_analyzing_title = /** @type {((inputs?: Verify_Email_Analyzing_TitleInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Verify_Email_Analyzing_TitleInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_verify_email_analyzing_title(inputs)
	return zh_verify_email_analyzing_title(inputs)
});