/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Verify_Email_AnalyzingInputs */

const zh_verify_email_analyzing = /** @type {(inputs: Verify_Email_AnalyzingInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`正在验证邮箱链接...`)
};

const en_verify_email_analyzing = /** @type {(inputs: Verify_Email_AnalyzingInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Verifying email link...`)
};

/**
* | output |
* | --- |
* | "Verifying email link..." |
*
* @param {Verify_Email_AnalyzingInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const verify_email_analyzing = /** @type {((inputs?: Verify_Email_AnalyzingInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Verify_Email_AnalyzingInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_verify_email_analyzing(inputs)
	return zh_verify_email_analyzing(inputs)
});