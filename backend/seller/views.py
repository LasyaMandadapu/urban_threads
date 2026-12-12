
from django.shortcuts import render
from django.db.models import Sum, F

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status, generics

from products.models import Product
from products.serializers import ProductSerializer
from products.permissions import IsSeller

from orders.models import OrderItem
from orders.serializers import OrderItemSerializer


# 1. View seller orders
class SellerOrdersView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):

        if request.user.user_type != "seller":
            return Response(
                {"error": "Only sellers can view these orders."},
                status=status.HTTP_403_FORBIDDEN
            )

        order_items = OrderItem.objects.filter(
            seller=request.user
        ).select_related(
            "order", "product"
        ).order_by("-order__created_at")

        serializer = OrderItemSerializer(
            order_items,
            many=True
        )

        return Response(serializer.data)


# 2. Update order status
class UpdateOrderStatusView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, item_id):

        if request.user.user_type != "seller":
            return Response(
                {"error": "Only sellers can update order status."},
                status=status.HTTP_403_FORBIDDEN
            )

        try:
            order_item = OrderItem.objects.get(
                id=item_id,
                seller=request.user
            )
        except OrderItem.DoesNotExist:
            return Response(
                {"error": "Order item not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        new_status = request.data.get("status")

        allowed_statuses = [
            "shipped",
            "delivered",
            "cancelled"
        ]

        if new_status not in allowed_statuses:
            return Response(
                {"error": "Invalid order status."},
                status=status.HTTP_400_BAD_REQUEST
            )

        order_item.status = new_status
        order_item.save()

        return Response(
            {
                "message": "Order status updated successfully.",
                "status": order_item.status
            },
            status=status.HTTP_200_OK
        )


# 3. View all seller products and add a product
class SellerProductListCreateView(generics.ListCreateAPIView):
    permission_classes = [IsSeller]
    serializer_class = ProductSerializer

    def get_queryset(self):
        return Product.objects.filter(
            seller=self.request.user
        )

    def perform_create(self, serializer):
        serializer.save(seller=self.request.user)


# 4. View, update and delete a seller product
class SellerProductDetailView(generics.RetrieveUpdateDestroyAPIView):
    permission_classes = [IsSeller]
    serializer_class = ProductSerializer

    def get_queryset(self):
        return Product.objects.filter(
            seller=self.request.user
        )


# 5. Seller Dashboard Statistics
class SellerDashboardStatsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):

        if request.user.user_type != "seller":
            return Response(
                {"error": "Only sellers can view dashboard statistics."},
                status=status.HTTP_403_FORBIDDEN
            )

        products = Product.objects.filter(
            seller=request.user
        )

        order_items = OrderItem.objects.filter(
            seller=request.user
        )

        active_items = order_items.exclude(
            status="cancelled"
        )

        total_sales = active_items.aggregate(
            total=Sum(F("price") * F("quantity"))
        )["total"] or 0

        return Response({
            "total_products": products.count(),
            "total_orders": order_items.count(),
            "pending_orders": order_items.filter(
                status="placed"
            ).count(),
            "total_sales": str(total_sales)
        })
