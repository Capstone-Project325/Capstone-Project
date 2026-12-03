from rest_framework.response import Response
from rest_framework.decorators import api_view
from .models import Cart, CartItem

# Create your views here.

@api_view(['GET'])
def cart_view(request):
    items = CartItem.objects.all()
    cart_data = []
    for item in items:
        cart_data.append({
            'item_name': item.item_name,
            'variant': item.variant,
            'quantity': item.quantity,
            'price': str(item.price),
        })

    return Response({'cart_items': cart_data})
    
    


