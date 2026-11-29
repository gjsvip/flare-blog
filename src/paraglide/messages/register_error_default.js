/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Register_Error_DefaultInputs */

const zh_register_error_default = /** @type {(inputs: Register_Error_DefaultInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`服务器连接异常，请稍后重试。`)
};

const en_register_error_default = /** @type {(inputs: Register_Error_DefaultInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Server connection error, please try again later.`)
};

/**
* | output |
* | --- |
* | "Server connection error, please try again later." |
*
* @param {Register_Error_DefaultInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const register_error_default = /** @type {((inputs?: Register_Error_DefaultInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Register_Error_DefaultInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_register_error_default(inputs)
	return zh_register_error_default(inputs)
});