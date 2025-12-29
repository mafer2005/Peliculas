const express = require('express');
const app = express();
const path = require('path');
const movieRoutes = require('./src/routes/routesMovies');

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// configurar hbs
app.set('view engine', 'hbs');
app.set('views', path.join(__dirname, 'src/views'));

// rutas API
app.use('/api', movieRoutes);

// rutas de vistas
app.get('/', (req, res) => res.render('index'));
app.get('/login', (req, res) => res.render('login'));
app.get('/perfil', (req, res) => res.render('perfil'));
app.get('/carrito', (req, res) => res.render('Carrito'));
app.get('/formulario', (req, res) => res.render('Formulario'));
app.get('/peliculas', (req, res) => res.render('todasMovies'));
app.get('/venta', (req, res) => res.render('Venta'));
app.get('/compras', (req, res) => res.render('VerificarCompras'));
app.get('/password', (req, res) => res.render('Password'));

app.get('/restablecer/:token', (req, res) => {
    res.render('RestablecerPassword',{
        token:req.params.token});
    });
app.get('/detalles', (req, res) => res.render('detallesPelicula'));
app.get('/trailer', (req, res) => res.render('trailerPelicula'));
app.get('/actores', (req, res) => res.render('actoresPelicula'));
app.get('/estadisticas', (req, res) => res.render('estadisticasPelicula'));
app.get('/modificar', (req, res) => res.render('modificarUsuario'));

app.use(express.static(path.join(__dirname, 'src')));


const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Servidor corriendo en puerto ${PORT}`);
});
