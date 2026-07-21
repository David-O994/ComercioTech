const productos = [
  {
   
    nombre: "Laptop Gamer",
    descripcion: "Laptop con tarjeta gráfica dedicada",
    precio: 1200,
    stock: 10,
    categoria: "Electrónica",
    fechaCreacion: new Date()
  },
  {
    
    nombre: "Auriculares Bluetooth",
    descripcion: "Auriculares inalámbricos con cancelación de ruido",
    precio: 80,
    stock: 50,
    categoria: "Accesorios",
    fechaCreacion: new Date()
  }
];
await db.collection("products").insertMany(productos);
