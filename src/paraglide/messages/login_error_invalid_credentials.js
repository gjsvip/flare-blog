/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Login_Error_Invalid_CredentialsInputs */

const zh_login_error_invalid_credentials = /** @type {(inputs: Login_Error_Invalid_CredentialsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`账号或密码错误`)
};

const en_login_error_invalid_credentials = /** @type {(inputs: Login_Error_Invalid_CredentialsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Incorrect account or password`)
};

/**
* | output |
* | --- |
* | "Incorrect account or password" |
*
* @param {Login_Error_Invalid_CredentialsInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const login_error_invalid_credentials = /** @type {((inputs?: Login_Error_Invalid_CredentialsInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Login_Error_Invalid_CredentialsInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_login_error_invalid_credentials(inputs)
	return zh_login_error_invalid_credentials(inputs)
});