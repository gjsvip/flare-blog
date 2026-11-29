/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Register_Header_DescInputs */

const zh_register_header_desc = /** @type {(inputs: Register_Header_DescInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`欢迎加入，填写以下信息即可注册新账号`)
};

const en_register_header_desc = /** @type {(inputs: Register_Header_DescInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Welcome! Fill in your details below to create a new account`)
};

/**
* | output |
* | --- |
* | "Welcome! Fill in your details below to create a new account" |
*
* @param {Register_Header_DescInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const register_header_desc = /** @type {((inputs?: Register_Header_DescInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Register_Header_DescInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_register_header_desc(inputs)
	return zh_register_header_desc(inputs)
});