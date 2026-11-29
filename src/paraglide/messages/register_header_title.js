/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Register_Header_TitleInputs */

const zh_register_header_title = /** @type {(inputs: Register_Header_TitleInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`注册账号`)
};

const en_register_header_title = /** @type {(inputs: Register_Header_TitleInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Create Account`)
};

/**
* | output |
* | --- |
* | "Create Account" |
*
* @param {Register_Header_TitleInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const register_header_title = /** @type {((inputs?: Register_Header_TitleInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Register_Header_TitleInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_register_header_title(inputs)
	return zh_register_header_title(inputs)
});