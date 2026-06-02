const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Ruta de la base de datos
const dbPath = path.join(__dirname, 'database', 'sistema_troqueles.db');

// Conexión a SQLite
const db = new sqlite3.Database(dbPath, (error) => {
    if (error) {
        console.error('Error al conectar con SQLite:', error.message);
    } else {
        console.log('Conectado a SQLite correctamente');
    }
});

// Ruta principal
app.get('/', (req, res) => {
    res.json({
        mensaje: 'Backend funcionando correctamente'
    });
});

// Dashboard
app.get('/api/dashboard', (req, res) => {
    db.get('SELECT * FROM vista_dashboard_resumen', [], (error, row) => {
        if (error) {
            res.status(500).json({ error: true, mensaje: error.message });
        } else {
            res.json(row);
        }
    });
});

// Materiales
app.get('/api/materiales', (req, res) => {
    db.all('SELECT * FROM materiales', [], (error, rows) => {
        if (error) {
            res.status(500).json({ error: true, mensaje: error.message });
        } else {
            res.json(rows);
        }
    });
});

// Categorías
app.get('/api/categorias', (req, res) => {
    db.all('SELECT * FROM categorias ORDER BY nombre_categoria ASC', [], (error, rows) => {
        if (error) {
            res.status(500).json({ error: true, mensaje: error.message });
        } else {
            res.json(rows);
        }
    });
});

// Proveedores
app.get('/api/proveedores', (req, res) => {
    db.all('SELECT * FROM proveedores ORDER BY nombre_proveedor ASC', [], (error, rows) => {
        if (error) {
            res.status(500).json({ error: true, mensaje: error.message });
        } else {
            res.json(rows);
        }
    });
});

// Crear material
app.post('/api/materiales', (req, res) => {
    const {
        codigo_material,
        nombre_material,
        descripcion,
        id_categoria,
        id_proveedor,
        unidad_medida,
        stock_actual,
        stock_minimo,
        ubicacion
    } = req.body;

    const sql = `
        INSERT INTO materiales (
            codigo_material,
            nombre_material,
            descripcion,
            id_categoria,
            id_proveedor,
            unidad_medida,
            stock_actual,
            stock_minimo,
            ubicacion
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    db.run(sql, [
        codigo_material,
        nombre_material,
        descripcion,
        id_categoria,
        id_proveedor,
        unidad_medida,
        stock_actual,
        stock_minimo,
        ubicacion
    ], function(error) {
        if (error) {
            res.status(500).json({ error: true, mensaje: error.message });
        } else {
            res.json({
                error: false,
                mensaje: 'Material registrado correctamente',
                id_material: this.lastID
            });
        }
    });
});

// Actualizar material
app.put('/api/materiales/:id', (req, res) => {
    const { id } = req.params;

    const {
        codigo_material,
        nombre_material,
        descripcion,
        id_categoria,
        id_proveedor,
        unidad_medida,
        stock_actual,
        stock_minimo,
        ubicacion,
        estado
    } = req.body;

    const sql = `
        UPDATE materiales
        SET
            codigo_material = ?,
            nombre_material = ?,
            descripcion = ?,
            id_categoria = ?,
            id_proveedor = ?,
            unidad_medida = ?,
            stock_actual = ?,
            stock_minimo = ?,
            ubicacion = ?,
            estado = ?
        WHERE id_material = ?
    `;

    db.run(sql, [
        codigo_material,
        nombre_material,
        descripcion,
        id_categoria,
        id_proveedor,
        unidad_medida,
        stock_actual,
        stock_minimo,
        ubicacion,
        estado,
        id
    ], function(error) {
        if (error) {
            res.status(500).json({ error: true, mensaje: error.message });
        } else {
            res.json({
                error: false,
                mensaje: 'Material actualizado correctamente',
                cambios: this.changes
            });
        }
    });
});

// Desactivar material
app.delete('/api/materiales/:id', (req, res) => {
    const { id } = req.params;

    const sql = `
        UPDATE materiales
        SET estado = 'INACTIVO'
        WHERE id_material = ?
    `;

    db.run(sql, [id], function(error) {
        if (error) {
            res.status(500).json({ error: true, mensaje: error.message });
        } else {
            res.json({
                error: false,
                mensaje: 'Material desactivado correctamente',
                cambios: this.changes
            });
        }
    });
});

// Piezas
app.get('/api/piezas', (req, res) => {
    db.all('SELECT * FROM piezas', [], (error, rows) => {
        if (error) {
            res.status(500).json({ error: true, mensaje: error.message });
        } else {
            res.json(rows);
        }
    });
});

// Troqueles
app.get('/api/troqueles', (req, res) => {
    db.all('SELECT * FROM troqueles', [], (error, rows) => {
        if (error) {
            res.status(500).json({ error: true, mensaje: error.message });
        } else {
            res.json(rows);
        }
    });
});

// Producción
app.get('/api/produccion', (req, res) => {
    db.all('SELECT * FROM vista_produccion_detallada', [], (error, rows) => {
        if (error) {
            res.status(500).json({ error: true, mensaje: error.message });
        } else {
            res.json(rows);
        }
    });
});

// Embarques
app.get('/api/embarques', (req, res) => {
    db.all('SELECT * FROM vista_embarques_detallados', [], (error, rows) => {
        if (error) {
            res.status(500).json({ error: true, mensaje: error.message });
        } else {
            res.json(rows);
        }
    });
});

// Clientes
app.get('/api/clientes', (req, res) => {
    db.all('SELECT * FROM clientes', [], (error, rows) => {
        if (error) {
            res.status(500).json({ error: true, mensaje: error.message });
        } else {
            res.json(rows);
        }
    });
});

// Transportistas
app.get('/api/transportistas', (req, res) => {
    db.all('SELECT * FROM transportistas', [], (error, rows) => {
        if (error) {
            res.status(500).json({ error: true, mensaje: error.message });
        } else {
            res.json(rows);
        }
    });
});

// Login básico
app.post('/api/login', (req, res) => {
    const { correo, password } = req.body;

    const sql = `
        SELECT 
            u.id_usuario,
            u.nombre_completo,
            u.correo,
            r.nombre_rol
        FROM usuarios u
        INNER JOIN roles r ON u.id_rol = r.id_rol
        WHERE u.correo = ?
        AND u.password_hash = ?
        AND u.estado = 'ACTIVO'
    `;

    db.get(sql, [correo, password], (error, usuario) => {
        if (error) {
            res.status(500).json({ error: true, mensaje: error.message });
        } else if (!usuario) {
            res.status(401).json({
                error: true,
                mensaje: 'Correo o contraseña incorrectos'
            });
        } else {
            res.json({
                error: false,
                mensaje: 'Login correcto',
                usuario
            });
        }
    });
});

app.get('/api/movimientos', (req, res) => {
    const sql = `
        SELECT
            mm.id_movimiento,
            mm.folio_movimiento,
            mm.tipo_movimiento,
            mm.fecha_movimiento,
            u.nombre_completo AS usuario,
            mat.id_material,
            mat.codigo_material,
            mat.nombre_material,
            dmm.cantidad,
            dmm.costo_unitario,
            (dmm.cantidad * dmm.costo_unitario) AS total,
            mm.observaciones
        FROM movimientos_material mm
        INNER JOIN usuarios u ON mm.id_usuario = u.id_usuario
        INNER JOIN detalle_movimientos_material dmm ON mm.id_movimiento = dmm.id_movimiento
        INNER JOIN materiales mat ON dmm.id_material = mat.id_material
        ORDER BY mm.id_movimiento DESC
    `;

    db.all(sql, [], (error, rows) => {
        if (error) {
            res.status(500).json({ error: true, mensaje: error.message });
        } else {
            res.json(rows);
        }
    });
});

app.post('/api/movimientos', (req, res) => {
    const {
        tipo_movimiento,
        id_material,
        cantidad,
        costo_unitario,
        observaciones
    } = req.body;

    const id_usuario = 1;
    const folio_movimiento = 'MOV-' + Date.now();

    db.serialize(() => {
        db.run(
            `
            INSERT INTO movimientos_material (
                folio_movimiento,
                tipo_movimiento,
                id_usuario,
                observaciones
            )
            VALUES (?, ?, ?, ?)
            `,
            [
                folio_movimiento,
                tipo_movimiento,
                id_usuario,
                observaciones
            ],
            function(error) {
                if (error) {
                    return res.status(500).json({
                        error: true,
                        mensaje: error.message
                    });
                }

                const id_movimiento = this.lastID;

                db.run(
                    `
                    INSERT INTO detalle_movimientos_material (
                        id_movimiento,
                        id_material,
                        cantidad,
                        costo_unitario
                    )
                    VALUES (?, ?, ?, ?)
                    `,
                    [
                        id_movimiento,
                        id_material,
                        cantidad,
                        costo_unitario || 0
                    ],
                    function(errorDetalle) {
                        if (errorDetalle) {
                            return res.status(500).json({
                                error: true,
                                mensaje: errorDetalle.message
                            });
                        }

                        res.json({
                            error: false,
                            mensaje: 'Movimiento registrado correctamente',
                            id_movimiento,
                            folio_movimiento
                        });
                    }
                );
            }
        );
    });
});

// Actualizar estado de embarque
app.put('/api/embarques/:id/estado', (req, res) => {
    const { id } = req.params;
    const { estado_embarque } = req.body;

    const estadosPermitidos = ['PENDIENTE', 'ENVIADO', 'ENTREGADO', 'CANCELADO'];

    if (!estadosPermitidos.includes(estado_embarque)) {
        return res.status(400).json({
            error: true,
            mensaje: 'Estado de embarque no válido'
        });
    }

    const sql = `
        UPDATE embarques
        SET estado_embarque = ?
        WHERE id_embarque = ?
    `;

    db.run(sql, [estado_embarque, id], function(error) {
        if (error) {
            res.status(500).json({
                error: true,
                mensaje: error.message
            });
        } else {
            res.json({
                error: false,
                mensaje: 'Estado de embarque actualizado correctamente',
                cambios: this.changes
            });
        }
    });
});

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`Servidor backend corriendo en http://localhost:${PORT}`);
});