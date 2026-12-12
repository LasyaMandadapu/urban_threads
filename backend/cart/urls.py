
# from django.urls import include, path
# from .views import CartView

# urlpatterns = [
#     path("", CartView.as_view(), name="cart"),
#     path("api/cart/", include("cart.urls")),
# ]

from django.urls import path
from .views import CartView

urlpatterns = [
    path('', CartView.as_view(), name='cart'),
]