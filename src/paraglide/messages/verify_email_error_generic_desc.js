/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Verify_Email_Error_Generic_DescInputs */

const zh_verify_email_error_generic_desc = /** @type {(inputs: Verify_Email_Error_Generic_DescInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`验证过程中发生错误，请重试。`)
};

const en_verify_email_error_generic_desc = /** @type {(inputs: Verify_Email_Error_Generic_DescInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`An error occurred during verification. Please try again.`)
};

/**
* | output |
* | --- |
* | "An error occurred during verification. Please try again." |
*
* @param {Verify_Email_Error_Generic_DescInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const verify_email_error_generic_desc = /** @type {((inputs?: Verify_Email_Error_Generic_DescInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Verify_Email_Error_Generic_DescInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_verify_email_error_generic_desc(inputs)
	return zh_verify_email_error_generic_desc(inputs)
});