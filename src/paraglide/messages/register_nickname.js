/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Register_NicknameInputs */

const zh_register_nickname = /** @type {(inputs: Register_NicknameInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`用户昵称`)
};

const en_register_nickname = /** @type {(inputs: Register_NicknameInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Nickname`)
};

/**
* | output |
* | --- |
* | "Nickname" |
*
* @param {Register_NicknameInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const register_nickname = /** @type {((inputs?: Register_NicknameInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Register_NicknameInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_register_nickname(inputs)
	return zh_register_nickname(inputs)
});