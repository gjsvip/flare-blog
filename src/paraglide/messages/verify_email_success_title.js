/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Verify_Email_Success_TitleInputs */

const zh_verify_email_success_title = /** @type {(inputs: Verify_Email_Success_TitleInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`验证成功`)
};

const en_verify_email_success_title = /** @type {(inputs: Verify_Email_Success_TitleInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Verification Successful`)
};

/**
* | output |
* | --- |
* | "Verification Successful" |
*
* @param {Verify_Email_Success_TitleInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const verify_email_success_title = /** @type {((inputs?: Verify_Email_Success_TitleInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Verify_Email_Success_TitleInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_verify_email_success_title(inputs)
	return zh_verify_email_success_title(inputs)
});