/**
 * Allows only same-origin relative paths for post-auth redirects.
 * Rejects protocol-relative URLs, backslashes, and control characters.
 */
export function safeRedirectPath(
  value: string | null | undefined,
  fallback: string
): string {
  if (
    !value ||
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.startsWith("/\\") ||
    /[\u0000-\u001F]/.test(value)
  ) {
    return fallback;
  }

  return value;
}
