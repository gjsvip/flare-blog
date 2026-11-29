/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ name: NonNullable<unknown>, count: NonNullable<unknown> }} Taxonomy_Sheet_Delete_Category_DescInputs */

const zh_taxonomy_sheet_delete_category_desc = /** @type {(inputs: Taxonomy_Sheet_Delete_Category_DescInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`确定删除分类「${i?.name}」吗？${i?.count} 篇文章将失去这个分类。`)
};

const en_taxonomy_sheet_delete_category_desc = /** @type {(inputs: Taxonomy_Sheet_Delete_Category_DescInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Delete the category “${i?.name}”? ${i?.count} posts will lose this category.`)
};

/**
* | output |
* | --- |
* | "Delete the category “{name}”? {count} posts will lose this category." |
*
* @param {Taxonomy_Sheet_Delete_Category_DescInputs} inputs
* @param {{ locale?: "zh" | "en" }} options
* @returns {LocalizedString}
*/
export const taxonomy_sheet_delete_category_desc = /** @type {((inputs: Taxonomy_Sheet_Delete_Category_DescInputs, options?: { locale?: "zh" | "en" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Taxonomy_Sheet_Delete_Category_DescInputs, { locale?: "zh" | "en" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_taxonomy_sheet_delete_category_desc(inputs)
	return zh_taxonomy_sheet_delete_category_desc(inputs)
});