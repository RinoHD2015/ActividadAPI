// Importar dependencias
const express = require("express");
const morgan = require("morgan");

// Importar funciones de conexión a MongoDB
const { connectToMongo, getDb, ObjectId } = require("./db");

// Crear aplicación Express
const app = express();
const port = 3000;

// Middleware para logging de peticiones HTTP
app.use(morgan("dev"));

// Middleware para parsear el cuerpo de las solicitudes en formato JSON
app.use(express.json());

// Ruta principal
app.get("/usuarios", (req, res) => {
    res.send("Hello World! :D 2025");
});

// Endpoint para guardar Usuario
const bcrypt = require("bcrypt");
app.post("/Usuarios", async (req, res) => {
    try {
        const db = getDb();
        const { usuario, contraseña } = req.body;

        // Validación básica
        if (!usuario || !contraseña) {
            return res.status(400).json({
                error: "Se requieren usuario y contraseña",
            });
        }

        // Hash de la contraseña
        const contraseñaHash = await bcrypt.hash(contraseña, 10);

        const resultado = await db.collection("Usuarios").insertOne({
            usuario,
            contraseña: contraseñaHash,
            fechaCreacion: new Date(),
        });

        res.status(201).json({
            message: "Usuario guardado exitosamente",
            usuarioId: resultado.insertedId,
        });
    } catch (error) {
        console.error("Error al guardar el usuario:", error);
        res.status(500).json({
            error: "Error al guardar el usuario",
        });
    }
});

// Endpoint para verificar Usuario
app.post("/login", async (req, res) => {
    try {
        const db = getDb();
        const { usuario, contraseña } = req.body;

        // Validación básica
        if (!usuario || !contraseña) {
            return res.status(400).json({
                error: "Se requieren usuario y contraseña",
            });
        }

        // Buscar usuario en la base de datos
        const usuarioEncontrado = await db.collection("Usuarios").findOne({ usuario });

        if (!usuarioEncontrado) {
            return res.status(401).json({
                error: "Error en la autenticación: usuario no encontrado",
            });
        }

        // Comparar contraseñas
        const esValida = await bcrypt.compare(contraseña, usuarioEncontrado.contraseña);

        if (!esValida) {
            return res.status(401).json({
                error: "Error en la autenticación: contraseña incorrecta",
            });
        }

        res.status(200).json({
            message: "Autenticación satisfactoria",
        });
    } catch (error) {
        console.error("Error en la autenticación:", error);
        res.status(500).json({
            error: "Error en el servidor",
        });
    }
});

// Iniciar conexión a MongoDB y arrancar el servidor
connectToMongo()
    .then(() => {
        app.listen(port, () => {
            console.log(`Servidor escuchando en http://localhost:${port}`);
        });
    });

