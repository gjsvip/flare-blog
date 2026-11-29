/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Verify_Email_Success_ActionInputs */

const zh_verify_email_success_action = /** @type {(inputs: Verify_Email_Success_ActionInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`前往首页`)
};

const en_verify_email_success_action = /** @type {(inputs: Verify_Email_Success_ActionInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Go to Home`)
};

/**
* | output |
* | --- |
* | "Go to Home" |
*
* @param {Verify_Email_Success_ActionInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const verify_email_success_action = /** @type {((inputs?: Verify_Email_Success_ActionInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Verify_Email_Success_ActionInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_verify_email_success_action(inputs)
	return zh_verify_email_success_action(inputs)
});