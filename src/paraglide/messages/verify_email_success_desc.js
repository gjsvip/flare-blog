/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Verify_Email_Success_DescInputs */

const zh_verify_email_success_desc = /** @type {(inputs: Verify_Email_Success_DescInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`邮箱验证成功！现在你可以发表评论并使用站内完整功能。`)
};

const en_verify_email_success_desc = /** @type {(inputs: Verify_Email_Success_DescInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Email verified! You can now comment and access all site features.`)
};

/**
* | output |
* | --- |
* | "Email verified! You can now comment and access all site features." |
*
* @param {Verify_Email_Success_DescInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const verify_email_success_desc = /** @type {((inputs?: Verify_Email_Success_DescInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Verify_Email_Success_DescInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_verify_email_success_desc(inputs)
	return zh_verify_email_success_desc(inputs)
});