"""Shipping and stock rules. The one place these live; tested in backend/tests/test_rules.py."""

FREE_SHIPPING_FROM = 500_000
SHIPPING_FEE = 30_000

StockError = None | str  # None | "sold_out" | "over_stock"


def shipping_fee(subtotal: int) -> int:
    """Free from a 500.000 VND subtotal, otherwise 30.000 VND."""
    return 0 if subtotal >= FREE_SHIPPING_FROM else SHIPPING_FEE


def order_totals(line_totals: list[int]) -> tuple[int, int, int]:
    """(subtotal, shipping_fee, total). An empty cart gives (0, 0, 0)."""
    if not line_totals:
        return 0, 0, 0
    subtotal = sum(line_totals)
    ship = shipping_fee(subtotal)
    return subtotal, ship, subtotal + ship


def stock_error(quantity: int, stock: int) -> str | None:
    """'sold_out' when nothing is left, 'over_stock' when the quantity exceeds stock, else None."""
    if stock == 0:
        return "sold_out"
    if quantity > stock:
        return "over_stock"
    return None
