/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Register_Toast_Verification_SentInputs */

const zh_register_toast_verification_sent = /** @type {(inputs: Register_Toast_Verification_SentInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`验证邮件已发送，请查收邮件以激活账号。`)
};

const en_register_toast_verification_sent = /** @type {(inputs: Register_Toast_Verification_SentInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Verification email sent. Please check your inbox to activate your account.`)
};

/**
* | output |
* | --- |
* | "Verification email sent. Please check your inbox to activate your account." |
*
* @param {Register_Toast_Verification_SentInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const register_toast_verification_sent = /** @type {((inputs?: Register_Toast_Verification_SentInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Register_Toast_Verification_SentInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_register_toast_verification_sent(inputs)
	return zh_register_toast_verification_sent(inputs)
});