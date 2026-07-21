import React, { useState, useEffect } from 'react';
import './App.css';

const API_URL = "http://10.127.85.216:4000";

function App() {
  const [user, setUser] = useState(null);
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [orders, setOrders] = useState([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // -------------------------------
  // Registro y login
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
      localStorage.setItem('token', data.token);
      setMessage('Sesión iniciada');
    } catch (err) {
      setError(err.message);
    }
  };

  const logoutUser = async () => {
    try {
      const token = localStorage.getItem('token');
      await fetch(`${API_URL}/api/logout`, {
        method: 'POST',
        headers: { 'Authorization': token }
      });
      localStorage.removeItem('token');
      setUser(null);
      setMessage('Sesión cerrada');
    } catch (err) {
      setError(err.message);
    }
  };

  // -------------------------------
  // Recuperación de contraseña
  // -------------------------------
  const recoverPassword = async (email) => {
    try {
      const res = await fetch(`${API_URL}/api/recover`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      const data = await res.json();
      setMessage(data.message);
    } catch (err) {
      setError(err.message);
    }
  };

  const resetPassword = async (token, newPassword) => {
    try {
      const res = await fetch(`${API_URL}/api/reset`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, newPassword })
      });
      const data = await res.json();
      setMessage(data.message);
    } catch (err) {
      setError(err.message);
    }
  };

  // -------------------------------
  // Productos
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
  // Carrito
  // -------------------------------
  const addToCart = (product) => {
    setCart([...cart, { productId: product._id, nombre: product.nombre, cantidad: 1, precioUnitario: product.precio }]);
    setMessage('Producto agregado al carrito');
  };

  const removeFromCart = (index) => {
    setCart(cart.filter((_, i) => i !== index));
  };

  // -------------------------------
  // Pedidos
  // -------------------------------
  const createOrder = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/api/orders`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': token
        },
        body: JSON.stringify({ userId: user._id, items: cart, metodoPago: 'debito' }),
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
  // Perfil editable
  // -------------------------------
  const updateProfile = async (formData) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/api/users/${user._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': token
        },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      setUser(data);
      setMessage('Perfil actualizado');
    } catch (err) {
      setError(err.message);
    }
  };

  // -------------------------------
  // useEffect
  // -------------------------------
  useEffect(() => {
    loadProducts();
    if (user) {
      const token = localStorage.getItem('token');
      fetch(`${API_URL}/api/orders?userId=${user._id}`, {
        headers: { 'Authorization': token }
      })
        .then((res) => res.json())
        .then((data) => setOrders(data))
        .catch(() => setError('No se pudieron cargar pedidos'));
    }
  }, [user]);

  // -------------------------------
  // Render
  // -------------------------------
  return (
  <div className="app-shell">
    <h1>ComercioTech</h1>
    {message && <p className="success">{message}</p>}
    {error && <p className="popup">{error}</p>}

    {!user ? (
      <div className="panel">
        {/* Registro */}
        <h2>Registro</h2>
        <form className="crud-form" onSubmit={(e) => {
          e.preventDefault();
          registerUser({
            nombre: e.target.nombre.value,
            email: e.target.email.value,
            password: e.target.password.value,
            direccionDespacho: {
              calle: e.target.calle.value,
              ciudad: e.target.ciudad.value,
              pais: e.target.pais.value
            },
            telefono: e.target.telefono.value
          });
        }}>
          <input name="nombre" placeholder="Nombre" />
          <input name="email" placeholder="Email" />
          <input name="password" type="password" placeholder="Contraseña" />
          <input name="calle" placeholder="Calle" />
          <input name="ciudad" placeholder="Ciudad" />
          <input name="pais" placeholder="País" />
          <input name="telefono" placeholder="Teléfono" />
          <button className="primary" type="submit">Registrar</button>
        </form>

        {/* Login */}
        <h2>Login</h2>
        <form className="crud-form" onSubmit={(e) => {
          e.preventDefault();
          loginUser({
            email: e.target.email.value,
            password: e.target.password.value
          });
        }}>
          <input name="email" placeholder="Email" />
          <input name="password" type="password" placeholder="Contraseña" />
          <button className="primary" type="submit">Iniciar sesión</button>
        </form>

        {/* Recuperar contraseña */}
        <h2>Recuperar contraseña</h2>
        <form className="crud-form" onSubmit={async (e) => {
          e.preventDefault();
          const email = e.target.email.value;
          const res = await fetch(`${API_URL}/api/recover`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email })
          });
          const data = await res.json();
          setMessage(data.message);
          if (data.previewUrl) {
            setMessage(`Correo simulado. Vista previa: ${data.previewUrl}`);
          }
        }}>
          <input name="email" placeholder="Email" />
          <button className="secondary" type="submit">Recuperar</button>
        </form>

        {/* Resetear contraseña */}
        <h2>Resetear contraseña</h2>
        <form className="crud-form" onSubmit={async (e) => {
          e.preventDefault();
          const token = e.target.token.value;
          const newPassword = e.target.newPassword.value;
          const res = await fetch(`${API_URL}/api/reset`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ token, newPassword })
          });
          const data = await res.json();
          setMessage(data.message);
        }}>
          <input name="token" placeholder="Token recibido (desde Ethereal)" />
          <input name="newPassword" type="password" placeholder="Nueva contraseña" />
          <button className="secondary" type="submit">Resetear</button>
        </form>
      </div>
    ) : (
      <div className="panel">
        <h2>Bienvenido {user.nombre}</h2>
        <button className="secondary" onClick={logoutUser}>Cerrar sesión</button>

        {/* Perfil */}
        <h3>Mi perfil</h3>
        <form className="crud-form" onSubmit={(e) => {
          e.preventDefault();
          updateProfile({
            nombre: e.target.nombre.value,
            direccionDespacho: {
              calle: e.target.calle.value,
              ciudad: e.target.ciudad.value,
              pais: e.target.pais.value
            },
            telefono: e.target.telefono.value
          });
        }}>
          <input name="nombre" defaultValue={user.nombre} />
          <input name="calle" defaultValue={user.direccionDespacho?.calle} />
          <input name="ciudad" defaultValue={user.direccionDespacho?.ciudad} />
          <input name="pais" defaultValue={user.direccionDespacho?.pais} />
          <input name="telefono" defaultValue={user.telefono} />
          <button className="primary" type="submit">Actualizar perfil</button>
        </form>
      </div>
    )}

    {/* Productos */}
    <div className="panel">
      <h3>Productos</h3>
      <ul>
        {products.map((p, i) => (
          <li key={i}>
            {p.nombre} - ${p.precio}
            <button className="collection-buttons" onClick={() => addToCart(p)}>Agregar al carrito</button>
          </li>
        ))}
      </ul>
    </div>

    {/* Carrito */}
    <div className="panel">
      <h3>Carrito</h3>
      <ul>
        {cart.map((item, i) => (
          <li key={i}>
            {item.nombre} x {item.cantidad}
            <button className="danger" onClick={() => removeFromCart(i)}>Eliminar</button>
          </li>
        ))}
      </ul>
      {user && cart.length > 0 && (
        <button className="primary" onClick={createOrder}>Confirmar pedido</button>
      )}
    </div>

    {/* Pedidos */}
    {user && (
      <div className="panel">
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
