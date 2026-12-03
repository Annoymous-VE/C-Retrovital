"""Dedicated social-impact messaging service (non-quantified for prototype)."""


def get_cart_impact_message(has_ebooks: bool, has_membership: bool) -> str:
    """Return an honest, non-quantified social-impact message based on cart contents."""
    if has_ebooks and has_membership:
        return (
            "Your e-books and £4.99/month membership support Retrovital's mission in "
            "mental health, education, and community development."
        )
    if has_membership:
        return (
            "Your £4.99/month membership supports Retrovital's ongoing work in "
            "mental health, education, and community development."
        )
    if has_ebooks:
        return (
            "Your purchase supports Retrovital's work in mental health, education, "
            "and community development."
        )
    return (
        "Every Retrovital publication helps sustain our free educational resources "
        "across mental health, education, and community."
    )
