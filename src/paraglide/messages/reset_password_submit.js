/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Reset_Password_SubmitInputs */

const zh_reset_password_submit = /** @type {(inputs: Reset_Password_SubmitInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`更新密码`)
};

const en_reset_password_submit = /** @type {(inputs: Reset_Password_SubmitInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Update Password`)
};

/**
* | output |
* | --- |
* | "Update Password" |
*
* @param {Reset_Password_SubmitInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const reset_password_submit = /** @type {((inputs?: Reset_Password_SubmitInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Reset_Password_SubmitInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_reset_password_submit(inputs)
	return zh_reset_password_submit(inputs)
});