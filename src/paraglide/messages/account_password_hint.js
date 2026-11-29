/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Account_Password_HintInputs */

const zh_account_password_hint = /** @type {(inputs: Account_Password_HintInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`需要时可在此更新登录密码。`)
};

const en_account_password_hint = /** @type {(inputs: Account_Password_HintInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Update your sign-in password here when needed.`)
};

/**
* | output |
* | --- |
* | "Update your sign-in password here when needed." |
*
* @param {Account_Password_HintInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const account_password_hint = /** @type {((inputs?: Account_Password_HintInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Account_Password_HintInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_account_password_hint(inputs)
	return zh_account_password_hint(inputs)
});