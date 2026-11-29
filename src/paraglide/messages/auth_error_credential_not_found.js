/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Auth_Error_Credential_Not_FoundInputs */

const zh_auth_error_credential_not_found = /** @type {(inputs: Auth_Error_Credential_Not_FoundInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`该账号未绑定当前登录方式。`)
};

const en_auth_error_credential_not_found = /** @type {(inputs: Auth_Error_Credential_Not_FoundInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`This account is not linked to the requested sign-in method.`)
};

/**
* | output |
* | --- |
* | "This account is not linked to the requested sign-in method." |
*
* @param {Auth_Error_Credential_Not_FoundInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const auth_error_credential_not_found = /** @type {((inputs?: Auth_Error_Credential_Not_FoundInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Auth_Error_Credential_Not_FoundInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_auth_error_credential_not_found(inputs)
	return zh_auth_error_credential_not_found(inputs)
});