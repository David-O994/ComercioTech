import React, { useState, useEffect } from 'react';
import './App.css';

const API_URL = 'http://10.127.85.216:4000';

function App() {
  const [user, setUser] = useState(null);
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [orders, setOrders] = useState([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [authMode, setAuthMode] = useState('login');
  const [adminSection, setAdminSection] = useState('products');
  const [adminProductForm, setAdminProductForm] = useState({
    nombre: '',
    descripcion: '',
    precio: '',
    stock: '',
    categoria: '',
  });
  const [editingProductId, setEditingProductId] = useState(null);
  const [adminUserForm, setAdminUserForm] = useState({
    nombre: '',
    email: '',
    password: '',
    telefono: '',
    roles: 'user',
  });
  const [editingUserId, setEditingUserId] = useState(null);
  const [adminUsers, setAdminUsers] = useState([]);
  const [adminCartForm, setAdminCartForm] = useState({ userId: '', items: '' });
  const [editingCartId, setEditingCartId] = useState(null);
  const [adminCarts, setAdminCarts] = useState([]);
  const [adminOrderForm, setAdminOrderForm] = useState({
    userId: '',
    items: '',
    estado: 'pendiente',
    metodoPago: 'debito',
  });
  const [editingOrderId, setEditingOrderId] = useState(null);
  const [adminOrders, setAdminOrders] = useState([]);

  const isAdmin = user?.roles?.includes('admin');

  const switchAuthMode = (mode) => {
    setAuthMode(mode);
    setError('');
    setMessage('');
  };

  const resetAdminProductForm = () => {
    setAdminProductForm({ nombre: '', descripcion: '', precio: '', stock: '', categoria: '' });
    setEditingProductId(null);
  };

  const resetAdminUserForm = () => {
    setAdminUserForm({ nombre: '', email: '', password: '', telefono: '', roles: 'user' });
    setEditingUserId(null);
  };

  const resetAdminCartForm = () => {
    setAdminCartForm({ userId: '', items: '' });
    setEditingCartId(null);
  };

  const resetAdminOrderForm = () => {
    setAdminOrderForm({ userId: '', items: '', estado: 'pendiente', metodoPago: 'debito' });
    setEditingOrderId(null);
  };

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
      setAuthMode('login');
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
      if (token) {
        await fetch(`${API_URL}/api/logout`, {
          method: 'POST',
          headers: { Authorization: token },
        });
      }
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
        body: JSON.stringify({ email }),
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
        body: JSON.stringify({ token, newPassword }),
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

  const handleProductSubmit = (e) => {
    e.preventDefault();
    const newProduct = {
      _id: editingProductId || `${Date.now()}`,
      nombre: adminProductForm.nombre,
      descripcion: adminProductForm.descripcion,
      precio: Number(adminProductForm.precio),
      stock: Number(adminProductForm.stock),
      categoria: adminProductForm.categoria,
    };

    if (editingProductId) {
      setProducts((prev) => prev.map((item) => (item._id === editingProductId ? newProduct : item)));
    } else {
      setProducts((prev) => [newProduct, ...prev]);
    }

    resetAdminProductForm();
    setMessage(editingProductId ? 'Producto actualizado' : 'Producto creado');
  };

  const handleEditProduct = (product) => {
    setEditingProductId(product._id);
    setAdminProductForm({
      nombre: product.nombre,
      descripcion: product.descripcion || '',
      precio: product.precio,
      stock: product.stock,
      categoria: product.categoria || '',
    });
  };

  const handleDeleteProduct = (id) => {
    setProducts((prev) => prev.filter((item) => item._id !== id));
    setMessage('Producto eliminado');
  };

  // -------------------------------
  // Carrito
  // -------------------------------
  const addToCart = (product) => {
    const availableProduct = products.find((item) => item._id === product._id);
    if (!availableProduct || availableProduct.stock <= 0) {
      setError('No hay stock disponible para este producto');
      return;
    }

    setProducts((prev) =>
      prev.map((item) => (item._id === product._id ? { ...item, stock: item.stock - 1 } : item))
    );

    setCart((prevCart) => {
      const existingItem = prevCart.find((item) => item.productId === product._id);
      if (existingItem) {
        return prevCart.map((item) =>
          item.productId === product._id ? { ...item, cantidad: item.cantidad + 1 } : item
        );
      }
      return [
        ...prevCart,
        {
          productId: product._id,
          nombre: product.nombre,
          cantidad: 1,
          precioUnitario: product.precio,
        },
      ];
    });

    setMessage('Producto agregado al carrito');
  };

  const removeFromCart = (index) => {
    const itemToRemove = cart[index];
    if (!itemToRemove) return;

    setCart((prevCart) => prevCart.filter((_, i) => i !== index));
    setProducts((prev) =>
      prev.map((item) =>
        item._id === itemToRemove.productId ? { ...item, stock: item.stock + itemToRemove.cantidad } : item
      )
    );
    setMessage('Producto quitado del carrito');
  };

  // -------------------------------
  // Pedidos
  // -------------------------------
  const createOrder = async () => {
  try {
    if (!user) throw new Error('Debes iniciar sesión para confirmar un pedido');

    const token = localStorage.getItem('token');
    const res = await fetch(`${API_URL}/api/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: token,
      },
      body: JSON.stringify({ userId: user._id, items: cart, metodoPago: 'debito' }),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message);

    // Recargar productos desde la BD para ver stock actualizado
    await loadProducts();

    setOrders((prevOrders) => [...prevOrders, data]);
    setCart([]);
    setMessage('Pedido creado correctamente');
  } catch (err) {
    setError(err.message);
  }
};


  const handleAdminUserSubmit = (e) => {
    e.preventDefault();
    const newUser = {
      _id: editingUserId || `${Date.now()}`,
      nombre: adminUserForm.nombre,
      email: adminUserForm.email,
      password: adminUserForm.password,
      telefono: adminUserForm.telefono,
      roles: [adminUserForm.roles],
    };

    if (editingUserId) {
      setAdminUsers((prev) => prev.map((item) => (item._id === editingUserId ? newUser : item)));
    } else {
      setAdminUsers((prev) => [newUser, ...prev]);
    }

    resetAdminUserForm();
    setMessage(editingUserId ? 'Usuario actualizado' : 'Usuario creado');
  };

  const handleEditUser = (item) => {
    setEditingUserId(item._id);
    setAdminUserForm({
      nombre: item.nombre,
      email: item.email,
      password: item.password || '',
      telefono: item.telefono || '',
      roles: item.roles?.[0] || 'user',
    });
  };

  const handleDeleteUser = (id) => {
    setAdminUsers((prev) => prev.filter((item) => item._id !== id));
    setMessage('Usuario eliminado');
  };

  const handleAdminCartSubmit = (e) => {
    e.preventDefault();
    const newCart = {
      _id: editingCartId || `${Date.now()}`,
      userId: adminCartForm.userId,
      items: adminCartForm.items.split(',').filter(Boolean),
    };

    if (editingCartId) {
      setAdminCarts((prev) => prev.map((item) => (item._id === editingCartId ? newCart : item)));
    } else {
      setAdminCarts((prev) => [newCart, ...prev]);
    }

    resetAdminCartForm();
    setMessage(editingCartId ? 'Carrito actualizado' : 'Carrito creado');
  };

  const handleEditCart = (item) => {
    setEditingCartId(item._id);
    setAdminCartForm({ userId: item.userId, items: item.items.join(',') });
  };

  const handleDeleteCart = (id) => {
    setAdminCarts((prev) => prev.filter((item) => item._id !== id));
    setMessage('Carrito eliminado');
  };

  const handleAdminOrderSubmit = (e) => {
    e.preventDefault();
    const newOrder = {
      _id: editingOrderId || `${Date.now()}`,
      userId: adminOrderForm.userId,
      items: adminOrderForm.items.split(',').filter(Boolean),
      estado: adminOrderForm.estado,
      metodoPago: adminOrderForm.metodoPago,
    };

    if (editingOrderId) {
      setAdminOrders((prev) => prev.map((item) => (item._id === editingOrderId ? newOrder : item)));
    } else {
      setAdminOrders((prev) => [newOrder, ...prev]);
    }

    resetAdminOrderForm();
    setMessage(editingOrderId ? 'Pedido actualizado' : 'Pedido creado');
  };

  const handleEditOrder = (item) => {
    setEditingOrderId(item._id);
    setAdminOrderForm({
      userId: item.userId,
      items: item.items.join(','),
      estado: item.estado,
      metodoPago: item.metodoPago || 'debito',
    });
  };

  const handleDeleteOrder = (id) => {
    setAdminOrders((prev) => prev.filter((item) => item._id !== id));
    setMessage('Pedido eliminado');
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
          Authorization: token,
        },
        body: JSON.stringify(formData),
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
      if (token) {
        fetch(`${API_URL}/api/orders?userId=${user._id}`, {
          headers: { Authorization: token },
        })
          .then((res) => res.json())
          .then((data) => setOrders(data))
          .catch(() => setError('No se pudieron cargar pedidos'));
      }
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
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '16px' }}>
            <button
              type="button"
              className={authMode === 'login' ? 'primary' : 'secondary'}
              onClick={() => switchAuthMode('login')}
            >
              Iniciar sesión
            </button>
            <button
              type="button"
              className={authMode === 'register' ? 'primary' : 'secondary'}
              onClick={() => switchAuthMode('register')}
            >
              Registrarse
            </button>
            <button
              type="button"
              className={authMode === 'recover' ? 'primary' : 'secondary'}
              onClick={() => switchAuthMode('recover')}
            >
              Recuperar contraseña
            </button>
            <button
              type="button"
              className={authMode === 'reset' ? 'primary' : 'secondary'}
              onClick={() => switchAuthMode('reset')}
            >
              Resetear contraseña
            </button>
          </div>

          {authMode === 'register' && (
            <>
              <h2>Registro</h2>
              <form
                className="crud-form"
                onSubmit={(e) => {
                  e.preventDefault();
                  registerUser({
                    nombre: e.target.nombre.value,
                    email: e.target.email.value,
                    password: e.target.password.value,
                    direccionDespacho: {
                      calle: e.target.calle.value,
                      ciudad: e.target.ciudad.value,
                      pais: e.target.pais.value,
                    },
                    telefono: e.target.telefono.value,
                  });
                }}
              >
                <input name="nombre" placeholder="Nombre" />
                <input name="email" placeholder="Email" />
                <input name="password" type="password" placeholder="Contraseña" />
                <input name="calle" placeholder="Calle" />
                <input name="ciudad" placeholder="Ciudad" />
                <input name="pais" placeholder="País" />
                <input name="telefono" placeholder="Teléfono" />
                <button className="primary" type="submit">
                  Registrar
                </button>
              </form>
            </>
          )}

          {authMode === 'login' && (
            <>
              <h2>Login</h2>
              <form
                className="crud-form"
                onSubmit={(e) => {
                  e.preventDefault();
                  loginUser({
                    email: e.target.email.value,
                    password: e.target.password.value,
                  });
                }}
              >
                <input name="email" placeholder="Email" />
                <input name="password" type="password" placeholder="Contraseña" />
                <button className="primary" type="submit">
                  Iniciar sesión
                </button>
              </form>
            </>
          )}

          {authMode === 'recover' && (
            <>
              <h2>Recuperar contraseña</h2>
              <form
                className="crud-form"
                onSubmit={async (e) => {
                  e.preventDefault();
                  const email = e.target.email.value;
                  const res = await fetch(`${API_URL}/api/recover`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email }),
                  });
                  const data = await res.json();
                  setMessage(data.message);
                  if (data.previewUrl) {
                    setMessage(`Correo simulado. Vista previa: ${data.previewUrl}`);
                  }
                }}
              >
                <input name="email" placeholder="Email" />
                <button className="secondary" type="submit">
                  Recuperar
                </button>
              </form>
            </>
          )}

          {authMode === 'reset' && (
            <>
              <h2>Resetear contraseña</h2>
              <form
                className="crud-form"
                onSubmit={async (e) => {
                  e.preventDefault();
                  const token = e.target.token.value;
                  const newPassword = e.target.newPassword.value;
                  const res = await fetch(`${API_URL}/api/reset`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ token, newPassword }),
                  });
                  const data = await res.json();
                  setMessage(data.message);
                }}
              >
                <input name="token" placeholder="Token recibido (desde Ethereal)" />
                <input name="newPassword" type="password" placeholder="Nueva contraseña" />
                <button className="secondary" type="submit">
                  Resetear
                </button>
              </form>
            </>
          )}
        </div>
      ) : (
        <div className="panel">
          <h2>Bienvenido {user.nombre}</h2>
          <button className="secondary" onClick={logoutUser}>
            Cerrar sesión
          </button>

          <h3>Mi perfil</h3>
          <form
            className="crud-form"
            onSubmit={(e) => {
              e.preventDefault();
              updateProfile({
                nombre: e.target.nombre.value,
                direccionDespacho: {
                  calle: e.target.calle.value,
                  ciudad: e.target.ciudad.value,
                  pais: e.target.pais.value,
                },
                telefono: e.target.telefono.value,
              });
            }}
          >
            <input name="nombre" defaultValue={user.nombre} />
            <input name="calle" defaultValue={user.direccionDespacho?.calle} />
            <input name="ciudad" defaultValue={user.direccionDespacho?.ciudad} />
            <input name="pais" defaultValue={user.direccionDespacho?.pais} />
            <input name="telefono" defaultValue={user.telefono} />
            <button className="primary" type="submit">
              Actualizar perfil
            </button>
          </form>
        </div>
      )}

      {isAdmin && (
        <div className="panel">
          <h3>Panel de administración</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '12px' }}>
            <button type="button" className={adminSection === 'products' ? 'primary' : 'secondary'} onClick={() => setAdminSection('products')}>
              Productos
            </button>
            <button type="button" className={adminSection === 'users' ? 'primary' : 'secondary'} onClick={() => setAdminSection('users')}>
              Usuarios
            </button>
            <button type="button" className={adminSection === 'carts' ? 'primary' : 'secondary'} onClick={() => setAdminSection('carts')}>
              Carritos
            </button>
            <button type="button" className={adminSection === 'orders' ? 'primary' : 'secondary'} onClick={() => setAdminSection('orders')}>
              Pedidos
            </button>
          </div>

          {adminSection === 'products' && (
            <>
              <form className="crud-form" onSubmit={handleProductSubmit}>
                <input
                  name="nombre"
                  placeholder="Nombre"
                  value={adminProductForm.nombre}
                  onChange={(e) => setAdminProductForm({ ...adminProductForm, nombre: e.target.value })}
                />
                <input
                  name="descripcion"
                  placeholder="Descripción"
                  value={adminProductForm.descripcion}
                  onChange={(e) => setAdminProductForm({ ...adminProductForm, descripcion: e.target.value })}
                />
                <input
                  name="precio"
                  placeholder="Precio"
                  type="number"
                  value={adminProductForm.precio}
                  onChange={(e) => setAdminProductForm({ ...adminProductForm, precio: e.target.value })}
                />
                <input
                  name="stock"
                  placeholder="Stock"
                  type="number"
                  value={adminProductForm.stock}
                  onChange={(e) => setAdminProductForm({ ...adminProductForm, stock: e.target.value })}
                />
                <input
                  name="categoria"
                  placeholder="Categoría"
                  value={adminProductForm.categoria}
                  onChange={(e) => setAdminProductForm({ ...adminProductForm, categoria: e.target.value })}
                />
                <button className="primary" type="submit">
                  {editingProductId ? 'Guardar cambios' : 'Crear producto'}
                </button>
                {editingProductId && (
                  <button className="secondary" type="button" onClick={resetAdminProductForm}>
                    Cancelar
                  </button>
                )}
              </form>
              <ul>
                {products.map((p) => (
                  <li key={p._id} style={{ marginBottom: '8px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                      <span>
                        {p.nombre} — ${p.precio} — Stock {p.stock}
                      </span>
                      <div>
                        <button className="secondary" onClick={() => handleEditProduct(p)}>
                          Editar
                        </button>
                        <button className="danger" onClick={() => handleDeleteProduct(p._id)}>
                          Eliminar
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </>
          )}

          {adminSection === 'users' && (
            <>
              <form className="crud-form" onSubmit={handleAdminUserSubmit}>
                <input
                  name="nombre"
                  placeholder="Nombre"
                  value={adminUserForm.nombre}
                  onChange={(e) => setAdminUserForm({ ...adminUserForm, nombre: e.target.value })}
                />
                <input
                  name="email"
                  placeholder="Email"
                  value={adminUserForm.email}
                  onChange={(e) => setAdminUserForm({ ...adminUserForm, email: e.target.value })}
                />
                <input
                  name="password"
                  placeholder="Contraseña"
                  value={adminUserForm.password}
                  onChange={(e) => setAdminUserForm({ ...adminUserForm, password: e.target.value })}
                />
                <input
                  name="telefono"
                  placeholder="Teléfono"
                  value={adminUserForm.telefono}
                  onChange={(e) => setAdminUserForm({ ...adminUserForm, telefono: e.target.value })}
                />
                <input
                  name="roles"
                  placeholder="Rol"
                  value={adminUserForm.roles}
                  onChange={(e) => setAdminUserForm({ ...adminUserForm, roles: e.target.value })}
                />
                <button className="primary" type="submit">
                  {editingUserId ? 'Guardar cambios' : 'Crear usuario'}
                </button>
                {editingUserId && (
                  <button className="secondary" type="button" onClick={resetAdminUserForm}>
                    Cancelar
                  </button>
                )}
              </form>
              <ul>
                {adminUsers.map((item) => (
                  <li key={item._id} style={{ marginBottom: '8px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                      <span>{item.nombre} — {item.email}</span>
                      <div>
                        <button className="secondary" onClick={() => handleEditUser(item)}>
                          Editar
                        </button>
                        <button className="danger" onClick={() => handleDeleteUser(item._id)}>
                          Eliminar
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </>
          )}

          {adminSection === 'carts' && (
            <>
              <form className="crud-form" onSubmit={handleAdminCartSubmit}>
                <input
                  name="userId"
                  placeholder="ID de usuario"
                  value={adminCartForm.userId}
                  onChange={(e) => setAdminCartForm({ ...adminCartForm, userId: e.target.value })}
                />
                <input
                  name="items"
                  placeholder="Items (separados por coma)"
                  value={adminCartForm.items}
                  onChange={(e) => setAdminCartForm({ ...adminCartForm, items: e.target.value })}
                />
                <button className="primary" type="submit">
                  {editingCartId ? 'Guardar cambios' : 'Crear carrito'}
                </button>
                {editingCartId && (
                  <button className="secondary" type="button" onClick={resetAdminCartForm}>
                    Cancelar
                  </button>
                )}
              </form>
              <ul>
                {adminCarts.map((item) => (
                  <li key={item._id} style={{ marginBottom: '8px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                      <span>Usuario {item.userId} — {item.items.join(', ')}</span>
                      <div>
                        <button className="secondary" onClick={() => handleEditCart(item)}>
                          Editar
                        </button>
                        <button className="danger" onClick={() => handleDeleteCart(item._id)}>
                          Eliminar
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </>
          )}

          {adminSection === 'orders' && (
            <>
              <form className="crud-form" onSubmit={handleAdminOrderSubmit}>
                <input
                  name="userId"
                  placeholder="ID de usuario"
                  value={adminOrderForm.userId}
                  onChange={(e) => setAdminOrderForm({ ...adminOrderForm, userId: e.target.value })}
                />
                <input
                  name="items"
                  placeholder="Items (separados por coma)"
                  value={adminOrderForm.items}
                  onChange={(e) => setAdminOrderForm({ ...adminOrderForm, items: e.target.value })}
                />
                <input
                  name="estado"
                  placeholder="Estado"
                  value={adminOrderForm.estado}
                  onChange={(e) => setAdminOrderForm({ ...adminOrderForm, estado: e.target.value })}
                />
                <input
                  name="metodoPago"
                  placeholder="Método de pago"
                  value={adminOrderForm.metodoPago}
                  onChange={(e) => setAdminOrderForm({ ...adminOrderForm, metodoPago: e.target.value })}
                />
                <button className="primary" type="submit">
                  {editingOrderId ? 'Guardar cambios' : 'Crear pedido'}
                </button>
                {editingOrderId && (
                  <button className="secondary" type="button" onClick={resetAdminOrderForm}>
                    Cancelar
                  </button>
                )}
              </form>
              <ul>
                {adminOrders.map((item) => (
                  <li key={item._id} style={{ marginBottom: '8px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                      <span>Usuario {item.userId} — {item.estado}</span>
                      <div>
                        <button className="secondary" onClick={() => handleEditOrder(item)}>
                          Editar
                        </button>
                        <button className="danger" onClick={() => handleDeleteOrder(item._id)}>
                          Eliminar
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}

      <div className="panel">
        <h3>Productos</h3>
        <ul>
          {products.map((p) => (
            <li key={p._id} style={{ marginBottom: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                <span>
                  {p.nombre} - ${p.precio}
                  <br />
                  <small>Stock: {p.stock > 0 ? p.stock : 'Sin stock'}</small>
                </span>
                <button className="collection-buttons" onClick={() => addToCart(p)} disabled={p.stock <= 0}>
                  {p.stock > 0 ? 'Agregar al carrito' : 'Sin stock'}
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="panel">
        <h3>Carrito</h3>
        <ul>
          {cart.map((item, i) => (
            <li key={`${item.productId}-${i}`}>
              {item.nombre} x {item.cantidad}
              <button className="danger" onClick={() => removeFromCart(i)}>
                Eliminar
              </button>
            </li>
          ))}
        </ul>
        {user && cart.length > 0 && (
          <button className="primary" onClick={createOrder}>
            Confirmar pedido
          </button>
        )}
      </div>

      {user && (
        <div className="panel">
          <h3>Pedidos</h3>
          <ul>
            {orders.map((o, i) => (
              <li key={o._id || i}>Pedido {o._id || i + 1} - Estado: {o.estado}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default App;
