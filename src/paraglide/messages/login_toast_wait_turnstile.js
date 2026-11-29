/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Login_Toast_Wait_TurnstileInputs */

const zh_login_toast_wait_turnstile = /** @type {(inputs: Login_Toast_Wait_TurnstileInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`请等待安全验证完成`)
};

const en_login_toast_wait_turnstile = /** @type {(inputs: Login_Toast_Wait_TurnstileInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Please wait for the security check to complete`)
};

/**
* | output |
* | --- |
* | "Please wait for the security check to complete" |
*
* @param {Login_Toast_Wait_TurnstileInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const login_toast_wait_turnstile = /** @type {((inputs?: Login_Toast_Wait_TurnstileInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Login_Toast_Wait_TurnstileInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_login_toast_wait_turnstile(inputs)
	return zh_login_toast_wait_turnstile(inputs)
});