/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Register_SubmittingInputs */

const zh_register_submitting = /** @type {(inputs: Register_SubmittingInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`提交中...`)
};

const en_register_submitting = /** @type {(inputs: Register_SubmittingInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Submitting...`)
};

/**
* | output |
* | --- |
* | "Submitting..." |
*
* @param {Register_SubmittingInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const register_submitting = /** @type {((inputs?: Register_SubmittingInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Register_SubmittingInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_register_submitting(inputs)
	return zh_register_submitting(inputs)
});