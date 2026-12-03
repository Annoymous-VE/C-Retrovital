/** Honest, non-quantified social-impact messaging for the cart and site. */

export function getImpactMessage(hasEbooks: boolean, hasMembership: boolean): string {
  if (hasEbooks && hasMembership) {
    return "Your e-books and £4.99/month membership support Retrovital's mission in mental health, education, and community development.";
  }
  if (hasMembership) {
    return "Your £4.99/month membership supports Retrovital's ongoing work in mental health, education, and community development.";
  }
  if (hasEbooks) {
    return "Your purchase supports Retrovital's work in mental health, education, and community development.";
  }
  return 'Every Retrovital publication helps sustain our free educational resources across mental health, education, and community.';
}
