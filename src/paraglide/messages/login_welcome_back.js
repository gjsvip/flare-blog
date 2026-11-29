/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Login_Welcome_BackInputs */

const zh_login_welcome_back = /** @type {(inputs: Login_Welcome_BackInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`欢迎回来，请登录你的账号`)
};

const en_login_welcome_back = /** @type {(inputs: Login_Welcome_BackInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Welcome back, please sign in to your account`)
};

/**
* | output |
* | --- |
* | "Welcome back, please sign in to your account" |
*
* @param {Login_Welcome_BackInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const login_welcome_back = /** @type {((inputs?: Login_Welcome_BackInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Login_Welcome_BackInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_login_welcome_back(inputs)
	return zh_login_welcome_back(inputs)
});