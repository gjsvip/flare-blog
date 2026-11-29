/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Verify_Email_Error_ActionInputs */

const zh_verify_email_error_action = /** @type {(inputs: Verify_Email_Error_ActionInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`返回登录`)
};

const en_verify_email_error_action = /** @type {(inputs: Verify_Email_Error_ActionInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Back to Login`)
};

/**
* | output |
* | --- |
* | "Back to Login" |
*
* @param {Verify_Email_Error_ActionInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const verify_email_error_action = /** @type {((inputs?: Verify_Email_Error_ActionInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Verify_Email_Error_ActionInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_verify_email_error_action(inputs)
	return zh_verify_email_error_action(inputs)
});