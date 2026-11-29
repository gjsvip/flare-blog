/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ email: NonNullable<unknown> }} Forgot_Password_Success_DescInputs */

const zh_forgot_password_success_desc = /** @type {(inputs: Forgot_Password_Success_DescInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`重置密码链接已发送至 ${i?.email}。`)
};

const en_forgot_password_success_desc = /** @type {(inputs: Forgot_Password_Success_DescInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`A reset link has been sent to ${i?.email}.`)
};

/**
* | output |
* | --- |
* | "A reset link has been sent to {email}." |
*
* @param {Forgot_Password_Success_DescInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const forgot_password_success_desc = /** @type {((inputs: Forgot_Password_Success_DescInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Forgot_Password_Success_DescInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_forgot_password_success_desc(inputs)
	return zh_forgot_password_success_desc(inputs)
});