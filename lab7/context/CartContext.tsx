import React, { createContext, useContext, useMemo, useState } from 'react';

export type Product = {
    id: number;
    title: string;
    description: string;
    price: number;
    category: string;
    image_url: string;
    in_stock: boolean;
    created_at: string;
};

export type CartItem = {
    product: Product;
    quantity: number;
};

type CartContextType = {
    items: CartItem[];
    totalCount: number;
    totalPrice: number;
    addToCart: (product: Product, quantity?: number) => void;
    updateQuantity: (productId: number, quantity: number) => void;
    removeFromCart: (productId: number) => void;
    clearCart: () => void;
};

const CartContext = createContext<CartContextType>({
    items: [],
    totalCount: 0,
    totalPrice: 0,
    addToCart: () => { },
    updateQuantity: () => { },
    removeFromCart: () => { },
    clearCart: () => { },
});

export function CartProvider({ children }: { children: React.ReactNode }) {
    const [items, setItems] = useState<CartItem[]>([]);

    const addToCart = (product: Product, quantity = 1) => {
        setItems((prev) => {
            const existing = prev.find((i) => i.product.id === product.id);
            if (existing) {
                return prev.map((i) =>
                    i.product.id === product.id ? { ...i, quantity: i.quantity + quantity } : i
                );
            }
            return [...prev, { product, quantity }];
        });
    };

    const updateQuantity = (productId: number, quantity: number) => {
        if (quantity <= 0) {
            removeFromCart(productId);
            return;
        }
        setItems((prev) =>
            prev.map((i) => (i.product.id === productId ? { ...i, quantity } : i))
        );
    };

    const removeFromCart = (productId: number) => {
        setItems((prev) => prev.filter((i) => i.product.id !== productId));
    };

    const clearCart = () => setItems([]);

    const totalCount = useMemo(() => items.reduce((sum, i) => sum + i.quantity, 0), [items]);
    const totalPrice = useMemo(
        () => items.reduce((sum, i) => sum + Number(i.product.price) * i.quantity, 0),
        [items]
    );

    return (
        <CartContext.Provider
      value= {{ items, totalCount, totalPrice, addToCart, updateQuantity, removeFromCart, clearCart }
}
    >
{ children }
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);