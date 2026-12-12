#from django.db import models

# Create your models here.



from django.conf import settings
from django.db import models


class Product(models.Model):

    SIZE_CHOICES = [
        ('XS', 'XS'),
        ('S', 'S'),
        ('M', 'M'),
        ('L', 'L'),
        ('XL', 'XL'),
        ('XXL', 'XXL'),
    ]

    CATEGORY_CHOICES = [
        ('Men', 'Men'),
        ('Women', 'Women'),
        ('Footwear', 'Footwear'),
        ('Accessories', 'Accessories'),
        ('Kids', 'Kids'),
    ]

    AVAILABILITY_CHOICES = [
        ('In Stock', 'In Stock'),
        ('Out of Stock', 'Out of Stock'),
    ]

    title = models.CharField(max_length=200)
    brand = models.CharField(max_length=100)
    size = models.CharField(max_length=5, choices=SIZE_CHOICES)
    colour = models.CharField(max_length=50)
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES)
    price = models.DecimalField(max_digits=10, decimal_places=2)
    imageUrl = models.URLField(max_length=500)
    rating = models.DecimalField(max_digits=2, decimal_places=1, default=0)
    total_reviews = models.PositiveIntegerField(default=0)
    description = models.TextField(blank=True)

    availability = models.CharField(
        max_length=20,
        choices=AVAILABILITY_CHOICES,
        default='In Stock'
    )

    designer_note = models.TextField(blank=True, default='')
    is_designer = models.BooleanField(default=False)

    seller = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='products'
    )

    def __str__(self):
        return self.title
