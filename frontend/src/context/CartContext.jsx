import { createContext, useState, useCallback, useContext } from 'react'
import cartService from '../services/cartService'
import { AuthContext } from './AuthContext'

export const CartContext = createContext(null)

export function CartProvider({ children }) {
  const { isAuthenticated } = useContext(AuthContext)
  const [cart, setCart] = useState(null)
  const [loading, setLoading] = useState(false)

  const refreshCart = useCallback(async () => {
    if (!isAuthenticated) {
      setCart(null)
      return
    }
    setLoading(true)
    try {
      const data = await cartService.get()
      setCart(data)
    } finally {
      setLoading(false)
    }
  }, [isAuthenticated])

  const addToCart = useCallback(async (packageId, quantity = 1) => {
    await cartService.addItem(packageId, quantity)
    await refreshCart()
  }, [refreshCart])

  const updateQuantity = useCallback(async (itemId, quantity) => {
    await cartService.updateItem(itemId, quantity)
    await refreshCart()
  }, [refreshCart])

  const removeItem = useCallback(async (itemId) => {
    await cartService.removeItem(itemId)
    await refreshCart()
  }, [refreshCart])

  const clearCart = useCallback(async () => {
    await cartService.clear()
    setCart((prev) => (prev ? { ...prev, items: [], subtotal: 0, total_items: 0 } : prev))
  }, [])

  const itemCount = cart?.total_items || 0

  return (
    <CartContext.Provider value={{ cart, loading, refreshCart, addToCart, updateQuantity, removeItem, clearCart, itemCount }}>
      {children}
    </CartContext.Provider>
  )
}
