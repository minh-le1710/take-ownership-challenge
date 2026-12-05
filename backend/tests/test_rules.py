from app.rules import order_totals, shipping_fee, stock_error


def test_shipping_is_free_from_the_threshold():
    assert shipping_fee(500_000) == 0
    assert shipping_fee(900_000) == 0


def test_shipping_is_charged_below_the_threshold():
    assert shipping_fee(0) == 30_000
    assert shipping_fee(499_999) == 30_000


def test_order_totals_add_shipping():
    assert order_totals([190_000, 190_000]) == (380_000, 30_000, 410_000)


def test_order_totals_free_shipping_over_threshold():
    assert order_totals([500_000]) == (500_000, 0, 500_000)


def test_empty_cart_totals_are_zero():
    assert order_totals([]) == (0, 0, 0)


def test_stock_error_sold_out():
    assert stock_error(1, 0) == "sold_out"


def test_stock_error_over_stock():
    assert stock_error(5, 4) == "over_stock"


def test_stock_error_ok():
    assert stock_error(4, 4) is None
    assert stock_error(1, 10) is None
