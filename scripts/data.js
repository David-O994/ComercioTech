const bcrypt = require("bcrypt");
const { MongoClient, ObjectId } = require("mongodb");

async function poblarUsuarios() {
  const uri = "mongodb://localhost:27017";
  const client = new MongoClient(uri);

  try {
    await client.connect();
    const db = client.db("ComercioTech");
    const users = db.collection("users");

    // Usuarios iniciales
    const usuarios = [
      {
        email: "juan@example.com",
        password: "123456",
        nombre: "Juan Pérez",
        direccionDespacho: { calle: "Av. Libertad 123", ciudad: "Viña del Mar", pais: "Chile" },
        telefono: "+56 9 1111 2222",
        roles: ["user"]
      },
      {
        email: "maria@example.com",
        password: "abcdef",
        nombre: "María Lopez",
        direccionDespacho: { calle: "Calle 45 #678", ciudad: "Santiago", pais: "Chile" },
        telefono: "+56 9 3333 4444",
        roles: ["user", "admin"]
      }
    ];

    // Hashear contraseñas y construir documentos
    const usuariosHasheados = await Promise.all(
      usuarios.map(async (u) => {
        const hash = await bcrypt.hash(u.password, 10);
        return {
          email: u.email,
          passwordHash: hash,
          nombre: u.nombre,
          direccionDespacho: u.direccionDespacho,
          telefono: u.telefono,
          fechaRegistro: new Date(),
          roles: u.roles
        };
      })
    );

    await users.insertMany(usuariosHasheados);
    console.log("Usuarios insertados con esquema completo y contraseñas encriptadas.");
  } catch (err) {
    console.error("Error al poblar usuarios:", err);
  } finally {
    await client.close();
  }
}

poblarUsuarios();
