/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Reset_Password_Toast_Missing_TokenInputs */

const zh_reset_password_toast_missing_token = /** @type {(inputs: Reset_Password_Toast_Missing_TokenInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`重置链接缺少有效凭据`)
};

const en_reset_password_toast_missing_token = /** @type {(inputs: Reset_Password_Toast_Missing_TokenInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Reset link is missing valid credentials`)
};

/**
* | output |
* | --- |
* | "Reset link is missing valid credentials" |
*
* @param {Reset_Password_Toast_Missing_TokenInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const reset_password_toast_missing_token = /** @type {((inputs?: Reset_Password_Toast_Missing_TokenInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Reset_Password_Toast_Missing_TokenInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_reset_password_toast_missing_token(inputs)
	return zh_reset_password_toast_missing_token(inputs)
});