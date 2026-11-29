/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Reset_Password_SubmittingInputs */

const zh_reset_password_submitting = /** @type {(inputs: Reset_Password_SubmittingInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`更新中...`)
};

const en_reset_password_submitting = /** @type {(inputs: Reset_Password_SubmittingInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Updating...`)
};

/**
* | output |
* | --- |
* | "Updating..." |
*
* @param {Reset_Password_SubmittingInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const reset_password_submitting = /** @type {((inputs?: Reset_Password_SubmittingInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Reset_Password_SubmittingInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_reset_password_submitting(inputs)
	return zh_reset_password_submitting(inputs)
});