/** 打开文章的线上地址：统一用 /post/{id}.html，slug 只做内部标识。 */
export function openPublicPost(postId: number) {
  window.open(`/post/${postId}.html`, "_blank", "noopener");
}
