/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Profile_Validation_Password_MismatchInputs */

const zh_profile_validation_password_mismatch = /** @type {(inputs: Profile_Validation_Password_MismatchInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`两次输入的密码不一致`)
};

const en_profile_validation_password_mismatch = /** @type {(inputs: Profile_Validation_Password_MismatchInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`The two passwords do not match`)
};

/**
* | output |
* | --- |
* | "The two passwords do not match" |
*
* @param {Profile_Validation_Password_MismatchInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const profile_validation_password_mismatch = /** @type {((inputs?: Profile_Validation_Password_MismatchInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Profile_Validation_Password_MismatchInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_profile_validation_password_mismatch(inputs)
	return zh_profile_validation_password_mismatch(inputs)
});