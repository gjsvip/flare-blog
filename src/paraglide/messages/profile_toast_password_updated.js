/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Profile_Toast_Password_UpdatedInputs */

const zh_profile_toast_password_updated = /** @type {(inputs: Profile_Toast_Password_UpdatedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`密码已更新`)
};

const en_profile_toast_password_updated = /** @type {(inputs: Profile_Toast_Password_UpdatedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Password updated`)
};

/**
* | output |
* | --- |
* | "Password updated" |
*
* @param {Profile_Toast_Password_UpdatedInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const profile_toast_password_updated = /** @type {((inputs?: Profile_Toast_Password_UpdatedInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Profile_Toast_Password_UpdatedInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_profile_toast_password_updated(inputs)
	return zh_profile_toast_password_updated(inputs)
});