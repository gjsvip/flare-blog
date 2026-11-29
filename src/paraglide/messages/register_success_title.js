/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Register_Success_TitleInputs */

const zh_register_success_title = /** @type {(inputs: Register_Success_TitleInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`验证你的邮箱`)
};

const en_register_success_title = /** @type {(inputs: Register_Success_TitleInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Verify Your Email`)
};

/**
* | output |
* | --- |
* | "Verify Your Email" |
*
* @param {Register_Success_TitleInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const register_success_title = /** @type {((inputs?: Register_Success_TitleInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Register_Success_TitleInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_register_success_title(inputs)
	return zh_register_success_title(inputs)
});