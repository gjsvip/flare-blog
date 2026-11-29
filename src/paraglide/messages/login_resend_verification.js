/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Login_Resend_VerificationInputs */

const zh_login_resend_verification = /** @type {(inputs: Login_Resend_VerificationInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`重新发送验证邮件`)
};

const en_login_resend_verification = /** @type {(inputs: Login_Resend_VerificationInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Resend Verification Email`)
};

/**
* | output |
* | --- |
* | "Resend Verification Email" |
*
* @param {Login_Resend_VerificationInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const login_resend_verification = /** @type {((inputs?: Login_Resend_VerificationInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Login_Resend_VerificationInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_login_resend_verification(inputs)
	return zh_login_resend_verification(inputs)
});