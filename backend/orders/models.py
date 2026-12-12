#from django.db import models

# Create your models here.



from django.conf import settings
from django.db import models
from products.models import Product


class Order(models.Model):

    PAYMENT_CHOICES = [
        ('COD', 'Cash on Delivery'),
        ('CARD', 'Card'),
    ]

    PACKAGING_CHOICES = [
        ('STANDARD', 'Standard Packaging'),
        ('DISCREET', 'Discreet Packaging'),
    ]

    STATUS_CHOICES = [
        ('placed', 'Placed'),
        ('shipped', 'Shipped'),
        ('delivered', 'Delivered'),
        ('cancelled', 'Cancelled'),
    ]

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='orders'
    )

    order_number = models.CharField(max_length=30, unique=True)

    full_name = models.CharField(max_length=150)
    phone = models.CharField(max_length=15)
    address = models.TextField()
    city = models.CharField(max_length=100)
    state = models.CharField(max_length=100)
    pincode = models.CharField(max_length=10)

    payment_method = models.CharField(
        max_length=10,
        choices=PAYMENT_CHOICES
    )

    packaging = models.CharField(
        max_length=15,
        choices=PACKAGING_CHOICES
    )

    total_price = models.DecimalField(max_digits=12, decimal_places=2)
    status = models.CharField(
        max_length=15,
        choices=STATUS_CHOICES,
        default='placed'
    )

    is_paid = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.order_number


class OrderItem(models.Model):

    order = models.ForeignKey(
        Order,
        on_delete=models.CASCADE,
        related_name='items'
    )

    product = models.ForeignKey(
        Product,
        on_delete=models.SET_NULL,
        null=True,
        blank=True
    )

    seller = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name='sold_order_items'
    )

    product_title = models.CharField(max_length=200)
    product_brand = models.CharField(max_length=100)
    product_size = models.CharField(max_length=5)
    product_colour = models.CharField(max_length=50)
    product_image = models.URLField(max_length=500)
    price = models.DecimalField(max_digits=10, decimal_places=2)
    quantity = models.PositiveIntegerField(default=1)

    status = models.CharField(
        max_length=15,
        choices=Order.STATUS_CHOICES,
        default='placed'
    )

    def __str__(self):
        return f"{self.product_title} - {self.order.order_number}"
