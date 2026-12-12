#from django.shortcuts import render

# Create your views here.
import uuid

from django.db import transaction
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status

from cart.models import Cart, CartItem
from .models import Order, OrderItem
from .serializers import OrderSerializer


class CheckoutView(APIView):
    permission_classes = [IsAuthenticated]

    @transaction.atomic
    def post(self, request):

        payment_method = request.data.get("payment_method")
        packaging = request.data.get("packaging")

        full_name = request.data.get("full_name")
        phone = request.data.get("phone")
        address = request.data.get("address")
        city = request.data.get("city")
        state = request.data.get("state")
        pincode = request.data.get("pincode")

        # Validate payment method
        if payment_method not in ["COD", "CARD"]:
            return Response(
                {"error": "Invalid payment method."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Validate packaging
        if packaging not in ["STANDARD", "DISCREET"]:
            return Response(
                {"error": "Invalid packaging option."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Validate delivery details
        if not all([full_name, phone, address, city, state, pincode]):
            return Response(
                {"error": "Please provide complete delivery details."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Get customer's cart
        try:
            cart = Cart.objects.get(user=request.user)
        except Cart.DoesNotExist:
            return Response(
                {"error": "Cart is empty."},
                status=status.HTTP_400_BAD_REQUEST
            )

        cart_items = CartItem.objects.filter(
            cart=cart
        ).select_related("product", "product__seller")

        if not cart_items.exists():
            return Response(
                {"error": "Cart is empty."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Calculate total price on backend
        total_price = sum(
            item.product.price * item.quantity
            for item in cart_items
        )

        # Create order
        order = Order.objects.create(
            user=request.user,
            order_number=f"UT-{uuid.uuid4().hex[:10].upper()}",
            full_name=full_name,
            phone=phone,
            address=address,
            city=city,
            state=state,
            pincode=pincode,
            payment_method=payment_method,
            packaging=packaging,
            total_price=total_price,
        )

        # Create order items
        for item in cart_items:
            product = item.product

            OrderItem.objects.create(
                order=order,
                product=product,
                seller=product.seller,
                product_title=product.title,
                product_brand=product.brand,
                product_size=product.size,
                product_colour=product.colour,
                product_image=product.imageUrl,
                price=product.price,
                quantity=item.quantity,
            )

        # Clear cart after successful checkout
        cart_items.delete()

        serializer = OrderSerializer(order)

        return Response(
            {
                "message": "Order placed successfully!",
                "order": serializer.data
            },
            status=status.HTTP_201_CREATED
        )


class MyOrdersView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):

        orders = Order.objects.filter(
            user=request.user
        ).order_by("-created_at")

        serializer = OrderSerializer(
            orders,
            many=True
        )

        return Response(serializer.data)
