/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Profile_Validation_Current_Password_RequiredInputs */

const zh_profile_validation_current_password_required = /** @type {(inputs: Profile_Validation_Current_Password_RequiredInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`请输入当前密码`)
};

const en_profile_validation_current_password_required = /** @type {(inputs: Profile_Validation_Current_Password_RequiredInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Please enter your current password`)
};

/**
* | output |
* | --- |
* | "Please enter your current password" |
*
* @param {Profile_Validation_Current_Password_RequiredInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const profile_validation_current_password_required = /** @type {((inputs?: Profile_Validation_Current_Password_RequiredInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Profile_Validation_Current_Password_RequiredInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_profile_validation_current_password_required(inputs)
	return zh_profile_validation_current_password_required(inputs)
});