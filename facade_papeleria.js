"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var readline = require("readline");
// --------------------- SUBSYSTEM 1: INVENTARIO ---------------------
var Inventario = /** @class */ (function () {
    function Inventario() {
        this.productos = [
            { id: 1, nombre: "Lápiz", stock: 50, precio: 500 },
            { id: 2, nombre: "Cuaderno", stock: 30, precio: 2500 },
            { id: 3, nombre: "Borrador", stock: 40, precio: 800 },
            { id: 4, nombre: "Marcador", stock: 25, precio: 1500 }
        ];
    }
    Inventario.prototype.listarProductos = function () {
        var lista = "\n📦 PRODUCTOS EN STOCK:\n";
        for (var _i = 0, _a = this.productos; _i < _a.length; _i++) {
            var p = _a[_i];
            lista += "ID: ".concat(p.id, " | ").concat(p.nombre, " | Stock: ").concat(p.stock, " | $").concat(p.precio, "\n");
        }
        return lista;
    };
    Inventario.prototype.obtenerProducto = function (id) {
        return this.productos.find(function (p) { return p.id === id; });
    };
    Inventario.prototype.actualizarStock = function (id, cantidad) {
        var producto = this.obtenerProducto(id);
        if (producto && producto.stock >= cantidad) {
            producto.stock -= cantidad;
            return true;
        }
        return false;
    };
    return Inventario;
}());
// --------------------- SUBSYSTEM 2: PEDIDOS ---------------------
var Pedidos = /** @class */ (function () {
    function Pedidos() {
        this.pedidos = [];
    }
    Pedidos.prototype.agregarPedido = function (nombre, cantidad, total) {
        this.pedidos.push({ producto: nombre, cantidad: cantidad, total: total });
    };
    Pedidos.prototype.listarPedidos = function () {
        if (this.pedidos.length === 0) {
            return "\n📝 No hay pedidos registrados.\n";
        }
        var lista = "\n🛒 PEDIDOS REALIZADOS:\n";
        this.pedidos.forEach(function (p, i) {
            lista += "".concat(i + 1, ". ").concat(p.producto, " x").concat(p.cantidad, " = $").concat(p.total, "\n");
        });
        return lista;
    };
    return Pedidos;
}());
// --------------------- FACADE ---------------------
var PapeleriaFacade = /** @class */ (function () {
    function PapeleriaFacade(inventario, pedidos) {
        this.inventario = inventario || new Inventario();
        this.pedidos = pedidos || new Pedidos();
    }
    PapeleriaFacade.prototype.mostrarStock = function () {
        return this.inventario.listarProductos();
    };
    PapeleriaFacade.prototype.mostrarPedidos = function () {
        return this.pedidos.listarPedidos();
    };
    PapeleriaFacade.prototype.realizarPedido = function (idProducto, cantidad) {
        var producto = this.inventario.obtenerProducto(idProducto);
        if (!producto)
            return "❌ Producto no encontrado.";
        if (producto.stock < cantidad)
            return "⚠️ Stock insuficiente.";
        var exito = this.inventario.actualizarStock(idProducto, cantidad);
        if (exito) {
            var total = producto.precio * cantidad;
            this.pedidos.agregarPedido(producto.nombre, cantidad, total);
            return "\u2705 Pedido realizado: ".concat(producto.nombre, " x").concat(cantidad, " = $").concat(total);
        }
        return "❌ No se pudo realizar el pedido.";
    };
    return PapeleriaFacade;
}());
// --------------------- CLIENTE (MENÚ CON CONSOLA) ---------------------
var ClienteConsola = /** @class */ (function () {
    function ClienteConsola(facade) {
        this.rl = readline.createInterface({ input: process.stdin, output: process.stdout });
        this.facade = facade;
    }
    ClienteConsola.prototype.iniciar = function () {
        console.log("\n=== 🏪 SISTEMA DE PAPELERÍA ===");
        this.mostrarMenu();
    };
    ClienteConsola.prototype.mostrarMenu = function () {
        var _this = this;
        console.log("\nSeleccione una opci\u00F3n:\n1\uFE0F\u20E3 Nuevo pedido\n2\uFE0F\u20E3 Listar productos en stock\n3\uFE0F\u20E3 Listar pedidos realizados\n4\uFE0F\u20E3 Salir\n");
        this.rl.question("Opción: ", function (opcion) {
            switch (opcion) {
                case "1":
                    console.log(_this.facade.mostrarStock());
                    _this.rl.question("Ingrese el ID del producto: ", function (id) {
                        _this.rl.question("Ingrese la cantidad: ", function (cantidad) {
                            console.log(_this.facade.realizarPedido(parseInt(id), parseInt(cantidad)));
                            _this.mostrarMenu();
                        });
                    });
                    break;
                case "2":
                    console.log(_this.facade.mostrarStock());
                    _this.mostrarMenu();
                    break;
                case "3":
                    console.log(_this.facade.mostrarPedidos());
                    _this.mostrarMenu();
                    break;
                case "4":
                    console.log("👋 Saliendo del sistema...");
                    _this.rl.close();
                    break;
                default:
                    console.log("❌ Opción no válida.");
                    _this.mostrarMenu();
                    break;
            }
        });
    };
    return ClienteConsola;
}());
// --------------------- EJECUCIÓN ---------------------
var inventario = new Inventario();
var pedidos = new Pedidos();
var papeleria = new PapeleriaFacade(inventario, pedidos);
var cliente = new ClienteConsola(papeleria);
cliente.iniciar();
