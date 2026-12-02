/** Comptes internes (démo/support), jamais ceux d'un centre ou d'un client. */
export function isInternalTestEmail(email: string) {
  return email.toLocaleLowerCase().endsWith('@diaverum.test');
}
