
from rest_framework import serializers
from .models import Order, OrderItem


class OrderItemSerializer(serializers.ModelSerializer):

    class Meta:
        model = OrderItem
        fields = [
            "id",
            "product",
            "product_title",
            "product_brand",
            "product_size",
            "product_colour",
            "product_image",
            "price",
            "quantity",
            "status",
        ]


class OrderSerializer(serializers.ModelSerializer):

    items = OrderItemSerializer(many=True, read_only=True)

    class Meta:
        model = Order
        fields = [
            "id",
            "order_number",
            "full_name",
            "phone",
            "address",
            "city",
            "state",
            "pincode",
            "payment_method",
            "packaging",
            "total_price",
            "status",
            "is_paid",
            "created_at",
            "items",
        ]
        read_only_fields = [
            "id",
            "order_number",
            "total_price",
            "status",
            "is_paid",
            "created_at",
            "items",
        ]
