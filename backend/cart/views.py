
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status

from .models import Cart, CartItem
from products.models import Product
from .serializers import CartSerializer


class CartView(APIView):
    permission_classes = [IsAuthenticated]

    # GET: View cart items
    def get(self, request):
        cart, created = Cart.objects.get_or_create(
            user=request.user
        )

        serializer = CartSerializer(cart)
        return Response(serializer.data)

    # POST: Add product to cart
    def post(self, request):
        product_id = request.data.get("product_id")
        quantity = request.data.get("quantity", 1)

        try:
            quantity = int(quantity)

            if quantity < 1:
                return Response(
                    {"error": "Quantity must be at least 1."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            product = Product.objects.get(id=product_id)

        except (Product.DoesNotExist, TypeError, ValueError):
            return Response(
                {"error": "Invalid product or quantity."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        cart, created = Cart.objects.get_or_create(
            user=request.user
        )

        cart_item, created = CartItem.objects.get_or_create(
            cart=cart,
            product=product,
            defaults={"quantity": quantity},
        )

        if not created:
            cart_item.quantity += quantity
            cart_item.save()

        return Response(
            {"message": "Product added to cart."},
            status=status.HTTP_200_OK,
        )

    # PATCH: Update product quantity
    def patch(self, request):
        item_id = request.data.get("item_id")
        quantity = request.data.get("quantity")

        try:
            if item_id is None:
                return Response(
                    {"error": "Item ID is required."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            quantity = int(quantity)

            if quantity < 1:
                return Response(
                    {"error": "Quantity must be at least 1."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            cart = Cart.objects.get(user=request.user)

            cart_item = CartItem.objects.get(
                id=item_id,
                cart=cart,
            )

            cart_item.quantity = quantity
            cart_item.save()

            return Response(
                {
                    "message": "Cart quantity updated successfully.",
                    "quantity": cart_item.quantity,
                },
                status=status.HTTP_200_OK,
            )

        except (TypeError, ValueError):
            return Response(
                {"error": "Invalid quantity."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        except Cart.DoesNotExist:
            return Response(
                {"error": "Cart not found."},
                status=status.HTTP_404_NOT_FOUND,
            )

        except CartItem.DoesNotExist:
            return Response(
                {"error": "Cart item not found."},
                status=status.HTTP_404_NOT_FOUND,
            )

    # DELETE: Remove product from cart
    def delete(self, request):
        item_id = request.data.get("item_id")

        if item_id is None:
            return Response(
                {"error": "Item ID is required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            cart = Cart.objects.get(user=request.user)

            cart_item = CartItem.objects.get(
                id=item_id,
                cart=cart,
            )

            cart_item.delete()

            return Response(
                {"message": "Product removed from cart."},
                status=status.HTTP_200_OK,
            )

        except (Cart.DoesNotExist, CartItem.DoesNotExist):
            return Response(
                {"error": "Cart item not found."},
                status=status.HTTP_404_NOT_FOUND,
            )
