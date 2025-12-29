const { getMoviesMenu,getMovieData } = require('../services/movies');
const mongoose=require('../database');
const {Usuario ,Venta,Movie,DetalleVenta,Formulario}=require('../models/moviesDB');
const { now } = require('mongoose');


//menu de pelis
async function menuMovies(req, res) {
    const { titulo, genero } = req.query;
    const moviesTMDB = await getMoviesMenu({ titulo, genero });

    const moviesConPrecio = [];

    for (let m of moviesTMDB) {

        let movieDB = await Movie.findOne({ movieIdTMDB: m.id });

        //
        if (!movieDB) {
            const precioRandom = Math.floor(Math.random() * (200 - 50 + 1)) + 50;

            movieDB = await Movie.create({
                movieIdTMDB: m.id,
                titulo: m.titulo,
                poster: m.poster,
                precio: precioRandom
            });
        }

        moviesConPrecio.push({
            id: m.id,
            titulo: m.titulo,
            descripcion: m.descripcion,
            poster: m.poster,
            precio: movieDB.precio
        });
    }

    res.json(moviesConPrecio);
}




//info de peli
async function detallesMovie(req,res) {
    const {id}=req.params;

    const movie=await getMovieData(id);

    if(!movie){
        return res.status(404).json({error:'Pelicula no encontrada'});
    }

    res.json(movie);
}

async function agregarCarrito(req, res){
    const { idUsuario } = req.params;
    const { idMovie, titulo, poster, precio } = req.body;

    try {
        const existe = await DetalleVenta.findOne({
            idUsuario,
            movieIdTMDB: idMovie,
            idVenta: null
        });

        if (existe) {
            existe.Cantidad += 1;
            await existe.save();
            return res.json({ mensaje: 'Cantidad actualizada' });
        }


        const nuevo = new DetalleVenta({
            idUsuario,
            movieIdTMDB: idMovie,
            titulo,
            poster,
            Cantidad: 1,
            PrecioUnitario: precio, 
            idVenta: null
        });

        await nuevo.save();
        res.json({ mensaje: 'Película agregada al carrito' });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al agregar al carrito' });
    }
}


// BORRAR DEL CARRITO
async function borrarCarrito(req, res) {
    const { idMovie } = req.body;
    const { idUsuario } = req.params;

    try {
        const item = await DetalleVenta.findOne({
            idUsuario,
            movieIdTMDB: idMovie,
            idVenta: null
        });

        if (!item)
            return res.status(404).json({ error: 'No existe en carrito' });

        item.Cantidad--;

        if (item.Cantidad <= 0) {
            await item.deleteOne();
            return res.json({ mensaje: 'Película eliminada del carrito' });
        }

        await item.save();
        res.json({ mensaje: 'Cantidad actualizada' });

    } catch (error) {
        res.status(500).json({ error: 'Error al borrar del carrito' });
    }
}

async function  vaciarCarrito(req,res) {
    const{idUsuario}=req.params;
    try{
        await DetalleVenta.deleteMany({
            idUsuario,
            idVenta:null
        });
        res.json({mensaje:'Carrito vaciado con exito'})

    }catch{
        res.status(500).json({error:'Error al vaciar el carrito'})
    }
    
}


async function verCarrito(req, res){
    const { idUsuario } = req.params;

    try {
        const items = await DetalleVenta.find({
            idUsuario,
            idVenta: null
        });

        let total = 0;

        const peliculas = items.map(item => {
            const subtotal = item.PrecioUnitario * item.Cantidad;
            total += subtotal;

            return {
                id: item.movieIdTMDB,
                titulo: item.titulo,
                poster: item.poster,
                precio: item.PrecioUnitario,
                cantidad: item.Cantidad,
                subtotal
            };
        });

        res.json({ peliculas, total });

    } catch (error) {
        res.status(500).json({ error: 'Error al obtener carrito' });
    }
}

//----------
//venta--subtotlas total y datos de la terjeta 
async function RegistrarVenta(req,res) {
    const { idUsuario } = req.params;
    const { NombreTitular, NumeroTarjeta, FechaExpiracion, CVV } = req.body;

    try{
        const items=await DetalleVenta.find({
            idUsuario,
            idVenta:null
        });

        if(items.length===0){
            return res.status(400).json({error:'Carrito vacio'});
        }

        let total=0;

        items.forEach(item=>{
            total+=item.PrecioUnitario *item.Cantidad;
        });

        const nuevaVenta = new Venta({
            idUsuario,
            FechaCompra: new Date(),
            Total: total,
            NombreTitular,
            NumeroTarjeta,
            FechaExpiracion,
            CVV,
            estado: 'pagado'
        });

        await nuevaVenta.save();

        //asignar venta a cada detalles
        for(let item of items){
            item.idVenta=nuevaVenta._id;
            await item.save();
        }

        res.json({
            mensaje: 'Compra realizada con éxito',
            ventaId: nuevaVenta._id,
            total
        });
        
    }catch(error){
        res.status(500).json({error:'Error al procesar la venta',detalle:error})
    }
}





//nuevo usuario
async function registerUser(req,res){
    const {Nombre,Apellidos,Edad,Celular,Correo,Password}=req.body;

    try{
        //validar si el usuario ya existe 
        const existe=await Usuario.findOne({Correo});//busca el primero
        if(existe){
            return res.status(400).json({error:'El usuario ya existe'});
        }

        //crear nuevo usuario
        const nuevoUsuario=new Usuario({
            Nombre,
            Apellidos,
            Edad,
            Celular,
            Correo,
            Password
        });

        await nuevoUsuario.save();
        res.json({mensaje:'Usuario registrado con exito',usuario:nuevoUsuario});
    }catch(err){
        console.error(err);
        res.status(500).json({error:'Error al registrar el usuario',detalle:err});
    }
}

//login
async function login(req,res) {
    const {Correo,Password}=req.body;

    try{
        const usuario=await Usuario.findOne({Correo});
        if(!usuario) return res.status(400).json({error:'Correo no encontrado'});

        const esValido=await usuario.comparePassword(Password);
        if(!esValido) return res.status(400).json({error:'Password incorrecto'});

        res.json({
            mensaje:'Login exitoso',
            usuario:{
                id:usuario._id,
                Nombre:usuario.Nombre,
                Apellidos:usuario.Apellidos,
                Edad:usuario.Edad,
                Correo:usuario.Correo,
                Celular:usuario.Celular         
            }
        });

    }catch(err){
        res.status(500).json({error:'Usuario no encontrado',detalle:err});
    }
    
}


//info del perfil
// INFO PERFIL
async function datosUsuario(req, res) {
    const { id } = req.params;

    try {
        const usuario = await Usuario.findById(id).select('-Password');
        if (!usuario)
            return res.status(404).json({ error: 'Usuario no encontrado' });

        res.json(usuario);
    } catch (err) {
        res.status(500).json({ error: 'Error al obtener usuario' });
    }
}



//modificar datos 
async function modificarUsuario(req,res) {
    const { id } = req.params;
    const { Nombre, Apellidos, Edad, Celular, Correo } = req.body;

    try {
        const usuario = await Usuario.findByIdAndUpdate(
            id,
            { Nombre, Apellidos, Edad, Celular, Correo },
            { new: true }
        ).select('-Password');
        
        if (!usuario) return res.status(404).json({ error: 'Usuario no encontrado' });

        res.json({ mensaje: 'Datos del usuario actualizados', usuario });
    }catch(err){
        res.status(500).json({ error: 'No se modificacion los datos', detalle: err });
    }
    
}



//formulario
async function FormularioComentario(req,res) {
    const {Comentario}=req.body
    const {idUsuario}=req.params

    try{
        const nuevoComentario=new Formulario({
            idUsuario,
            Comentario
        });

        await nuevoComentario.save()
        res.json({
            mensaje: 'Comentario registrado con éxito',
            comentario: nuevoComentario
        });

    }catch(error){
        res.status(500).json({error:'Error al registrar el comentario',detalle:error})
    }
    
}





//restablecer contraseña comparar el correo y mandar gmail
const crypto = require('crypto');
const nodemailer = require('nodemailer');


async function mandarCorreo(req,res) {
    const {Correo}=req.body;

    try{

        const usuario=await Usuario.findOne({Correo});//donde coincida

        if(!usuario){
            return res.status(404).json({error:'Correo no registrado'});
        }

        //generar token
        const token=crypto.randomBytes(32).toString('hex');

        usuario.resetToken=token;
        usuario.resetTokenExpira=Date.now() + 3600000; //te da una hora
        await usuario.save();

        //configurar el gmail
        const transporte=nodemailer.createTransport({
            service:'gmail',
            auth:{
                user:'mariafeynava89@gmail.com',
                pass:'dalbzvwmlrztnehm'
            }
        });

        //enviar correo                                      aca va el token
        const link="http://localhost:3000/restablecer/"+token;
        //cuerpo correo
        await transporte.sendMail({
            from:'Recuperacion de contraseña <mariafeynava89@gmail.com>',
            to:Correo,
            subject:'Restablece tu contraseña',
            html:
            '<h2>¿Olvidaste tu contraseña?</h2>' +
            '<p>Haz clic en el siguiente botón:</p>' +
            '<a href="' + link + '" style="padding:10px 15px;background:#4CAF50;color:white;text-decoration:none;border-radius:5px;display:inline-block;">Restablecer contraseña</a>' +
            '<p>Este enlace expira en 1 hora</p>'
        })

        console.log("LINK ENVIADO:", link);
        res.json({mensaje:'Correo enviado con exito'});
    

    }catch(error){
        res.status(500).json({error:'Error al mandar correo',detalle:error});
    }
    
}

async function RestablecerPassword(req,res) {
    const {token}=req.params
    const {Password}=req.body;

    try{
        const usuario=await Usuario.findOne({
            resetToken:token,
            resetTokenExpira: {$gt:Date.now()}
        });

        if(!usuario) return res.status(404).json({error:'Token invalido'});

        usuario.Password=Password
        usuario.resetToken=null;
        usuario.resetTokenExpira=null;

        await usuario.save();

        res.json({mensaje:'Password actualizado con exito'});
    }catch(error){
        res.status(500).json({error:'No se actualizo el password',detalle:error})
    }
    
}

//mis compras//ver todas las compras
async function VerificarCompras(req, res) {
    const { idUsuario } = req.params;

    try {
        const ventas = await Venta.find({ idUsuario });

        if (ventas.length === 0) {
            return res.json({ compras: [] });
        }

        const ventasIds = ventas.map(v => v._id);

        const detalles = await DetalleVenta.find({
            idVenta: { $in: ventasIds }
        });

        const resultado = ventas.map(v => ({
            ventaId: v._id,
            estado: v.estado,
            total: v.Total,
            fecha: v.FechaCompra,
            peliculas: detalles
                .filter(d => d.idVenta.toString() === v._id.toString())
                .map(d => ({
                    titulo: d.titulo,
                    poster: d.poster,
                    precio: d.PrecioUnitario,
                    cantidad: d.Cantidad,
                    subtotal: d.PrecioUnitario * d.Cantidad
                }))
        }));

        res.json({ compras: resultado });

    } catch (error) {
        res.status(500).json({
            error: 'Error al ver el historial de compras',
            detalles: error
        });
    }
}


async function actualizarEstadoVenta(req,res) {
    const{idVenta}=req.params;
    const {estado}=req.body;

    try{
        const venta=await Venta.findByIdAndUpdate(
            idVenta,
            {estado},
            {new:true}

        );

        if(!venta){
            return res.status(404).json({error:'Venta no encontrada'});
        }

        res.json({mensaje:'Estado actualizado con exito',venta});

    }catch(error){
        res.status(500).json({error:'Error al actualizaar el estado',detalle:error});

    }
    
}

module.exports = { 
    menuMovies,
    detallesMovie,
    registerUser,
    login,
    datosUsuario,
    modificarUsuario,
    agregarCarrito,
    borrarCarrito,
    vaciarCarrito,
    verCarrito,
    FormularioComentario,
    RegistrarVenta,
    mandarCorreo,
    RestablecerPassword,
    VerificarCompras,
    actualizarEstadoVenta
};




