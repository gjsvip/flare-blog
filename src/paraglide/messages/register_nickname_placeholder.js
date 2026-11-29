/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Register_Nickname_PlaceholderInputs */

const zh_register_nickname_placeholder = /** @type {(inputs: Register_Nickname_PlaceholderInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`输入你的昵称`)
};

const en_register_nickname_placeholder = /** @type {(inputs: Register_Nickname_PlaceholderInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Enter your nickname`)
};

/**
* | output |
* | --- |
* | "Enter your nickname" |
*
* @param {Register_Nickname_PlaceholderInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const register_nickname_placeholder = /** @type {((inputs?: Register_Nickname_PlaceholderInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Register_Nickname_PlaceholderInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_register_nickname_placeholder(inputs)
	return zh_register_nickname_placeholder(inputs)
});