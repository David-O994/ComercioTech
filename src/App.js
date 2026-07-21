import React, { useState, useEffect } from 'react';

const API_URL = "http://10.127.85.216:4000";

function App() {
  // Estados principales
  const [user, setUser] = useState(null); // usuario autenticado
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [orders, setOrders] = useState([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // -------------------------------
  // Funciones de autenticación (RF001, RF002, RF003)
  // -------------------------------
  const registerUser = async (formData) => {
    try {
      const res = await fetch(`${API_URL}/api/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setMessage('Usuario registrado correctamente');
    } catch (err) {
      setError(err.message);
    }
  };

  const loginUser = async (credentials) => {
    try {
      const res = await fetch(`${API_URL}/api/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setUser(data.user);
      setMessage('Sesión iniciada');
    } catch (err) {
      setError(err.message);
    }
  };

  const logoutUser = () => {
    setUser(null);
    setMessage('Sesión cerrada');
  };

  // -------------------------------
  // Funciones de productos (RF004)
  // -------------------------------
  const loadProducts = async () => {
    try {
      const res = await fetch(`${API_URL}/api/products`);
      const data = await res.json();
      setProducts(data);
    } catch {
      setError('No se pudieron cargar productos');
    }
  };

  // -------------------------------
  // Funciones de carrito (RF006, RF007)
  // -------------------------------
  const addToCart = (product) => {
    setCart([...cart, { ...product, cantidad: 1 }]);
    setMessage('Producto agregado al carrito');
  };

  const updateCart = (index, cantidad) => {
    const newCart = [...cart];
    newCart[index].cantidad = cantidad;
    setCart(newCart);
  };

  const removeFromCart = (index) => {
    setCart(cart.filter((_, i) => i !== index));
  };

  // -------------------------------
  // Funciones de pedidos (RF005)
  // -------------------------------
  const createOrder = async () => {
    try {
      const res = await fetch(`${API_URL}/api/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user._id, items: cart }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setOrders([...orders, data]);
      setCart([]);
      setMessage('Pedido creado correctamente');
    } catch (err) {
      setError(err.message);
    }
  };

  // -------------------------------
  // useEffect para cargar datos iniciales
  // -------------------------------
  useEffect(() => {
    loadProducts();
    if (user) {
      // cargar pedidos del usuario
      fetch(`${API_URL}/api/orders?userId=${user._id}`)
        .then((res) => res.json())
        .then((data) => setOrders(data))
        .catch(() => setError('No se pudieron cargar pedidos'));
    }
  }, [user]);

  // -------------------------------
  // Render básico
  // -------------------------------
  return (
    <div>
      <h1>ComercioTech</h1>
      {message && <p style={{ color: 'green' }}>{message}</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}

      {!user ? (
        <div>
          <h2>Registro / Login</h2>
          {/* Aquí irían formularios para registro y login */}
        </div>
      ) : (
        <div>
          <h2>Bienvenido {user.nombre}</h2>
          <button onClick={logoutUser}>Cerrar sesión</button>

          <h3>Productos</h3>
          <ul>
            {products.map((p, i) => (
              <li key={i}>
                {p.nombre} - ${p.precio}
                <button onClick={() => addToCart(p)}>Agregar al carrito</button>
              </li>
            ))}
          </ul>

          <h3>Carrito</h3>
          <ul>
            {cart.map((item, i) => (
              <li key={i}>
                {item.nombre} x {item.cantidad}
                <button onClick={() => removeFromCart(i)}>Eliminar</button>
              </li>
            ))}
          </ul>
          <button onClick={createOrder}>Confirmar pedido</button>

          <h3>Pedidos</h3>
          <ul>
            {orders.map((o, i) => (
              <li key={i}>Pedido {o._id} - Estado: {o.estado}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default App;
