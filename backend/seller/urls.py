

from django.urls import path

from .views import (
    SellerOrdersView,
    UpdateOrderStatusView,
    SellerProductListCreateView,
    SellerProductDetailView,
    SellerDashboardStatsView,
)

urlpatterns = [
    path("orders/", SellerOrdersView.as_view(), name="seller-orders"),

    path(
        "orders/<int:item_id>/status/",
        UpdateOrderStatusView.as_view(),
        name="update-order-status"
    ),

    path(
        "products/",
        SellerProductListCreateView.as_view(),
        name="seller-products"
    ),

    path(
        "products/<int:pk>/",
        SellerProductDetailView.as_view(),
        name="seller-product-detail"
    ),
    path("dashboard-stats/", SellerDashboardStatsView.as_view(), name="seller-dashboard-stats"),
]

