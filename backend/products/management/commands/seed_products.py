import os
from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from products.models import Product


PRODUCT_IMAGES = {
    # Men's clothing
    "Classic Oxford Shirt": "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600",
    "Casual Cotton T-Shirt": "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600",
    "Slim Fit Jeans": "https://images.unsplash.com/photo-1542272604-787c3835535d?w=600",
    "Formal Trousers": "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=600",
    "Denim Jacket": "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=600",
    "Printed Casual Shirt": "https://plus.unsplash.com/premium_photo-1725021054837-bd4117e907b8?q=80&w=1074&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
    "Cotton Polo T-Shirt": "https://images.giordano.com/productphoto/01015514002/15_1_2_1_0620_0620.jpg",
    "Regular Fit Chinos": "https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=600",
    "Hooded Sweatshirt": "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=600",
    "Linen Casual Shirt": "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=600",
    "Checked Shirt": "https://images.unsplash.com/photo-1771340183956-6f69d2d08f43?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
    "Classic Blazer": "https://henrybucks.com.au/cdn/shop/files/henry-sartorial-plain-twill-sb2b-blazer-navy-reghenry-bucks33bsra0001-navy-r-46-784959.jpg?v=1738282699",
    "Track Pants": "https://images.unsplash.com/photo-1552902865-b72c031ac5ea?w=600",
    "Round Neck T-Shirt": "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600",
    "Winter Jacket": "https://images.unsplash.com/photo-1544923246-77307dd654cb?w=600",

    # Women's clothing
    "Floral Printed Dress": "https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=600",
    "Cotton Kurti": "https://quaclo.com/cdn/shop/products/QUA-BLUE-FLW-PRINTED-COTTON-KURTI.jpg?v=1698911629",
    "Casual Top": "https://images.unsplash.com/photo-1551163943-3f6a855d1153?w=600",
    "Straight Fit Jeans": "https://phrase.no/cdn/shop/files/miko-japan-jeans-new-blue-livid-phrase_1200x.jpg?v=1775588865",
    "Traditional Anarkali": "https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600",
    "Linen Shirt": "https://media.istockphoto.com/id/2274256964/photo/handsome-man-posing-at-studio.webp?a=1&b=1&s=612x612&w=0&k=20&c=xsJxmvxb-sC_Xfz-h3b0dhq6FMWlLJD3ZhUpAPAl9JY=",
    "Printed Maxi Dress": "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=600",
    "Palazzo Pants": "https://images.unsplash.com/photo-1509631179647-0177331693ae?w=600",
    "Ethnic Wear Set": "https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600",
    "Casual Tunic": "https://www.womanwithin.com/dw/image/v2/BBKT_PRD/on/demandware.static/-/Sites-masterCatalog_WomanWithin/default/dwf72eb057/images/hi-res/0037_25727_mc_6140.jpg",
    "Summer Jumpsuit": "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600",
    "Party Wear Dress": "https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=600",
    "Cotton Saree": "https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600",
    "Formal Blazer": "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=600",

    # Footwear
    "Casual Sneakers": "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600",
    "Running Shoes": "https://images.unsplash.com/photo-1560769629-975ec94e6a86?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
    "Formal Shoes": "https://images.unsplash.com/photo-1668069226492-508742b03147?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
    "Classic Sandals": "https://images.unsplash.com/photo-1603487742131-4160ec999306?w=600",
    "Sports Shoes": "https://images.unsplash.com/photo-1460353581641-37baddab0fa2?w=600",
    "Leather Loafers": "https://images.unsplash.com/photo-1533867617858-e7b97e060509?w=600",
    "Everyday Flats": "https://plus.unsplash.com/premium_photo-1764418158526-d02416f4f863?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
    "Canvas Shoes": "https://images.unsplash.com/photo-1771049873881-45b23a2e9847?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
    "Walking Shoes": "https://images.unsplash.com/photo-1637437757614-6491c8e915b5?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
    "Slip-On Sneakers": "https://plus.unsplash.com/premium_photo-1705887351211-5608f389ed06?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
    "Heels": "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=600",
    "Comfort Sandals": "https://plus.unsplash.com/premium_photo-1670574914335-0bcd4a768d76?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
    "Boots": "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600",

    # Accessories
    "Leather Wallet": "https://images.unsplash.com/photo-1627123424574-724758594e93?w=600",
    "Classic Handbag": "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600",
    "Wrist Watch": "https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=600",
    "Sunglasses": "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=600",
    "Travel Backpack": "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600",
    "Leather Belt": "https://images.unsplash.com/photo-1664286074176-5206ee5dc878?w=600",
    "Fashion Scarf": "https://plus.unsplash.com/premium_photo-1695604461122-d26e0abae78d?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
    "Shoulder Bag": "https://m.media-amazon.com/images/I/31hqjRUQwfL._SL500_.jpg",
    "Minimal Necklace": "https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=600",
    "Classic Bracelet": "https://images.unsplash.com/photo-1573408301185-9146fe634ad0?w=600",
    "Cap": "https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=600",
    "Tote Bag": "https://images.unsplash.com/photo-1544816155-12df9643f363?w=600",

    # Exclusive Designer Line
    "Designer Silk Evening Dress": "https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=600",
    "Designer Floral Gown": "https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=600",
    "Designer Premium Kurta": "https://www.wforwoman.com/cdn/shop/files/F12092-921127_1_6c769156-1c34-45d3-86d5-2f16ded39684.jpg?v=1756280349&width=1500",
    "Designer Luxury Saree": "https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600",
    "Designer Leather Sneakers": "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600",
    "Designer Signature Handbag": "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600",
}


class Command(BaseCommand):
    help = "Create UrbanThreads demo accounts and 54 products"

    def handle(self, *args, **options):
        User = get_user_model()

        # Create or update seller account
        seller, created = User.objects.get_or_create(
            username="Lasya",
            defaults={"user_type": "seller"}
        )
        seller.set_password("lasya123")
        seller.user_type = "seller"
        seller.save()

        # Create or update customer account
        customer, created = User.objects.get_or_create(
            username="Arjun",
            defaults={"user_type": "customer"}
        )
        customer.set_password("secret123")
        customer.user_type = "customer"
        customer.save()

        # Update images if products already exist
        if Product.objects.exists():
            updated_count = 0

            for product in Product.objects.all():
                image_url = PRODUCT_IMAGES.get(product.title)

                if image_url:
                    product.imageUrl = image_url
                    product.save(update_fields=["imageUrl"])
                    updated_count += 1

            self.stdout.write(
                self.style.SUCCESS(
                    f"Updated images for {updated_count} existing products."
                )
            )
            return

        categories = (
            ["Men"] * 15
            + ["Women"] * 14
            + ["Footwear"] * 13
            + ["Accessories"] * 12
        )

        # Reserve the required Designer Line IDs
        swaps = [(8, 15), (10, 16), (41, 29)]
        for a, b in swaps:
            categories[a], categories[b] = categories[b], categories[a]

        designer_products = {
            9: ("Designer Silk Evening Dress", "Women", 7499, "Black"),
            11: ("Designer Floral Gown", "Women", 6999, "Blue"),
            18: ("Designer Premium Kurta", "Women", 4999, "White"),
            20: ("Designer Luxury Saree", "Women", 8999, "Red"),
            42: ("Designer Leather Sneakers", "Footwear", 5999, "Black"),
            50: ("Designer Signature Handbag", "Accessories", 7999, "Brown"),
        }

        men_names = [
            "Classic Oxford Shirt", "Casual Cotton T-Shirt",
            "Slim Fit Jeans", "Formal Trousers", "Denim Jacket",
            "Printed Casual Shirt", "Cotton Polo T-Shirt",
            "Regular Fit Chinos", "Hooded Sweatshirt",
            "Linen Casual Shirt", "Checked Shirt",
            "Classic Blazer", "Track Pants",
            "Round Neck T-Shirt", "Winter Jacket"
        ]

        women_names = [
            "Floral Printed Dress", "Cotton Kurti",
            "Casual Top", "Straight Fit Jeans",
            "Traditional Anarkali", "Linen Shirt",
            "Printed Maxi Dress", "Palazzo Pants",
            "Ethnic Wear Set", "Casual Tunic",
            "Summer Jumpsuit", "Party Wear Dress",
            "Cotton Saree", "Formal Blazer"
        ]

        footwear_names = [
            "Casual Sneakers", "Running Shoes",
            "Formal Shoes", "Classic Sandals",
            "Sports Shoes", "Leather Loafers",
            "Everyday Flats", "Canvas Shoes",
            "Walking Shoes", "Slip-On Sneakers",
            "Heels", "Comfort Sandals", "Boots"
        ]

        accessory_names = [
            "Leather Wallet", "Classic Handbag",
            "Wrist Watch", "Sunglasses",
            "Travel Backpack", "Leather Belt",
            "Fashion Scarf", "Shoulder Bag",
            "Minimal Necklace", "Classic Bracelet",
            "Cap", "Tote Bag"
        ]

        names = {
            "Men": men_names,
            "Women": women_names,
            "Footwear": footwear_names,
            "Accessories": accessory_names,
        }

        sizes = ["S", "M", "L", "XL", "XXL", "XS"]
        colours = ["Black", "White", "Blue", "Red", "Green", "Brown"]
        brands = ["UrbanThreads", "StyleHub", "FashionEra", "TrendWear"]

        category_count = {category: 0 for category in names}

        for product_id in range(1, 55):
            category = categories[product_id - 1]

            if product_id in designer_products:
                title, category, price, colour = designer_products[product_id]
            else:
                category_count[category] += 1
                title = names[category][category_count[category] - 1]
                price = 799 + (product_id * 100)
                colour = colours[(product_id - 1) % len(colours)]

            is_designer = product_id in designer_products

            Product.objects.create(
                title=title,
                brand="UrbanThreads" if is_designer else brands[(product_id - 1) % 4],
                size=sizes[(product_id - 1) % len(sizes)],
                colour=colour,
                category=category,
                price=price,
                imageUrl=PRODUCT_IMAGES.get(title, ""),
                rating=round(3.5 + (product_id % 15) / 10, 1),
                total_reviews=20 + product_id * 5,
                description=f"Explore our {title}, designed for comfort and style.",
                availability="In Stock",
                designer_note=(
                    "An exclusive Designer Line creation."
                    if is_designer else ""
                ),
                is_designer=is_designer,
                seller=seller,
            )

        self.stdout.write(
            self.style.SUCCESS(
                "Successfully created 54 products and demo accounts!"
            )
        )
