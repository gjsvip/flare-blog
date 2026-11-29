/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Profile_Validation_New_Password_MinInputs */

const zh_profile_validation_new_password_min = /** @type {(inputs: Profile_Validation_New_Password_MinInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`新密码至少需要 8 位`)
};

const en_profile_validation_new_password_min = /** @type {(inputs: Profile_Validation_New_Password_MinInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`New password must be at least 8 characters`)
};

/**
* | output |
* | --- |
* | "New password must be at least 8 characters" |
*
* @param {Profile_Validation_New_Password_MinInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const profile_validation_new_password_min = /** @type {((inputs?: Profile_Validation_New_Password_MinInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Profile_Validation_New_Password_MinInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_profile_validation_new_password_min(inputs)
	return zh_profile_validation_new_password_min(inputs)
});