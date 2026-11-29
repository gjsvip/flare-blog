/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Register_Success_DescInputs */

const zh_register_success_desc = /** @type {(inputs: Register_Success_DescInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`验证邮件已发送至你的邮箱，请点击邮件中的链接以激活账号。`)
};

const en_register_success_desc = /** @type {(inputs: Register_Success_DescInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`A verification email has been sent to your inbox. Click the link to activate your account.`)
};

/**
* | output |
* | --- |
* | "A verification email has been sent to your inbox. Click the link to activate your account." |
*
* @param {Register_Success_DescInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const register_success_desc = /** @type {((inputs?: Register_Success_DescInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Register_Success_DescInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_register_success_desc(inputs)
	return zh_register_success_desc(inputs)
});