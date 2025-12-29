const express = require('express');
const router = express.Router();

const {
    menuMovies,
    detallesMovie,
    registerUser,
    login,
    datosUsuario,
    modificarUsuario,
    agregarCarrito,
    borrarCarrito,
    verCarrito,
    vaciarCarrito,
    FormularioComentario,
    RegistrarVenta,
    mandarCorreo,
    RestablecerPassword,
    VerificarCompras,
    actualizarEstadoVenta
} = require('../controllers/MovieController');

// PELÍCULAS
router.get('/movies', menuMovies);
router.get('/movies/:id', detallesMovie);

// USUARIO
router.post('/registrarUsuario', registerUser);
router.post('/login', login);
router.get('/datosUsuario/:id', datosUsuario);
router.put('/modificarUsuario/:id', modificarUsuario);

// CARRITO
router.post('/agregarCarrito/:idUsuario', agregarCarrito);
router.post('/borrarCarrito/:idUsuario', borrarCarrito);
router.get('/verCarrito/:idUsuario', verCarrito);
router.delete('/vaciarCarrito/:idUsuario', vaciarCarrito);

//Formulario
router.post('/formulario/:idUsuario',FormularioComentario);

//Venta
router.post('/venta/:idUsuario', RegistrarVenta);

//RESTABLECER PASSWORD
router.post('/mandarCorreo',mandarCorreo);
router.post('/restablecer-password/:token', RestablecerPassword);

//VERIFICAR COMPRAS
router.get('/verCompras/:idUsuario',VerificarCompras);
router.put('/venta/estado/:idVenta', actualizarEstadoVenta);



module.exports = router;
