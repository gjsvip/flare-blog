/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Profile_Update_Password_FuwariInputs */

const zh_profile_update_password_fuwari = /** @type {(inputs: Profile_Update_Password_FuwariInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`更新密码`)
};

const en_profile_update_password_fuwari = /** @type {(inputs: Profile_Update_Password_FuwariInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Update Password`)
};

/**
* | output |
* | --- |
* | "Update Password" |
*
* @param {Profile_Update_Password_FuwariInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const profile_update_password_fuwari = /** @type {((inputs?: Profile_Update_Password_FuwariInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Profile_Update_Password_FuwariInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_profile_update_password_fuwari(inputs)
	return zh_profile_update_password_fuwari(inputs)
});