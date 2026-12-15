
from rest_framework import generics
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import SearchFilter, OrderingFilter

from .models import Product
from .serializers import ProductSerializer
from .pagination import ProductPagination


class ProductListView(generics.ListAPIView):
    serializer_class = ProductSerializer
    pagination_class = ProductPagination

    filter_backends = [
        DjangoFilterBackend,
        SearchFilter,
        OrderingFilter,
    ]

    filterset_fields = ["category", "brand"]
    search_fields = ["title", "brand"]
    ordering_fields = ["price", "rating"]
    ordering = ["id"]

    def get_permissions(self):
        if self.request.query_params.get("is_designer") == "true":
            return [IsAuthenticated()]

        return [AllowAny()]

    def get_queryset(self):
        queryset = Product.objects.all()

        # Separate regular products and Designer Line products
        if self.request.query_params.get("is_designer") == "true":
            queryset = queryset.filter(is_designer=True)
        else:
            queryset = queryset.filter(is_designer=False)

        # Filter by minimum rating
        rating = self.request.query_params.get("rating")

        if rating:
            try:
                rating_value = float(rating)
                queryset = queryset.filter(rating__gte=rating_value)
            except (ValueError, TypeError):
                pass

        return queryset.order_by("id")


class ProductDetailView(generics.RetrieveAPIView):
    serializer_class = ProductSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        return Product.objects.all()

    def retrieve(self, request, *args, **kwargs):
        product = self.get_object()

        if product.is_designer and not request.user.is_authenticated:
            from rest_framework.exceptions import NotAuthenticated

            raise NotAuthenticated(
                "Login is required to view this Designer Line product."
            )

        serializer = self.get_serializer(product)

        return Response(serializer.data)


class CategoryListView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        categories = [
            "Men",
            "Women",
            "Footwear",
            "Accessories",
            "Kids",
        ]

        return Response(categories)
