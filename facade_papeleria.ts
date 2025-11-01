import * as readline from "readline";

// --------------------- SUBSYSTEM 1: INVENTARIO ---------------------
class Inventario {
    private productos: { id: number; nombre: string; stock: number; precio: number }[] = [
        { id: 1, nombre: "Lápiz", stock: 50, precio: 500 },
        { id: 2, nombre: "Cuaderno", stock: 30, precio: 2500 },
        { id: 3, nombre: "Borrador", stock: 40, precio: 800 },
        { id: 4, nombre: "Marcador", stock: 25, precio: 1500 }
    ];

    public listarProductos(): string {
        let lista = "\n📦 PRODUCTOS EN STOCK:\n";
        for (const p of this.productos) {
            lista += `ID: ${p.id} | ${p.nombre} | Stock: ${p.stock} | $${p.precio}\n`;
        }
        return lista;
    }

    public obtenerProducto(id: number) {
        return this.productos.find(p => p.id === id);
    }

    public actualizarStock(id: number, cantidad: number): boolean {
        const producto = this.obtenerProducto(id);
        if (producto && producto.stock >= cantidad) {
            producto.stock -= cantidad;
            return true;
        }
        return false;
    }
}

// --------------------- SUBSYSTEM 2: PEDIDOS ---------------------
class Pedidos {
    private pedidos: { producto: string; cantidad: number; total: number }[] = [];

    public agregarPedido(nombre: string, cantidad: number, total: number): void {
        this.pedidos.push({ producto: nombre, cantidad, total });
    }

    public listarPedidos(): string {
        if (this.pedidos.length === 0) {
            return "\n📝 No hay pedidos registrados.\n";
        }

        let lista = "\n🛒 PEDIDOS REALIZADOS:\n";
        this.pedidos.forEach((p, i) => {
            lista += `${i + 1}. ${p.producto} x${p.cantidad} = $${p.total}\n`;
        });
        return lista;
    }
}

// --------------------- FACADE ---------------------
class PapeleriaFacade {
    private inventario: Inventario;
    private pedidos: Pedidos;

    constructor(inventario?: Inventario, pedidos?: Pedidos) {
        this.inventario = inventario || new Inventario();
        this.pedidos = pedidos || new Pedidos();
    }

    public mostrarStock(): string {
        return this.inventario.listarProductos();
    }

    public mostrarPedidos(): string {
        return this.pedidos.listarPedidos();
    }

    public realizarPedido(idProducto: number, cantidad: number): string {
        const producto = this.inventario.obtenerProducto(idProducto);
        if (!producto) return "❌ Producto no encontrado.";
        if (producto.stock < cantidad) return "⚠️ Stock insuficiente.";

        const exito = this.inventario.actualizarStock(idProducto, cantidad);
        if (exito) {
            const total = producto.precio * cantidad;
            this.pedidos.agregarPedido(producto.nombre, cantidad, total);
            return `✅ Pedido realizado: ${producto.nombre} x${cantidad} = $${total}`;
        }
        return "❌ No se pudo realizar el pedido.";
    }
}

// --------------------- CLIENTE (MENÚ CON CONSOLA) ---------------------
class ClienteConsola {
    private facade: PapeleriaFacade;
    private rl = readline.createInterface({ input: process.stdin, output: process.stdout });

    constructor(facade: PapeleriaFacade) {
        this.facade = facade;
    }

    public iniciar() {
        console.log("\n=== 🏪 SISTEMA DE PAPELERÍA ===");
        this.mostrarMenu();
    }

    private mostrarMenu() {
        console.log(`
Seleccione una opción:
1️⃣ Nuevo pedido
2️⃣ Listar productos en stock
3️⃣ Listar pedidos realizados
4️⃣ Salir
`);
        this.rl.question("Opción: ", (opcion) => {
            switch (opcion) {
                case "1":
                    console.log(this.facade.mostrarStock());
                    this.rl.question("Ingrese el ID del producto: ", (id) => {
                        this.rl.question("Ingrese la cantidad: ", (cantidad) => {
                            console.log(
                                this.facade.realizarPedido(parseInt(id), parseInt(cantidad))
                            );
                            this.mostrarMenu();
                        });
                    });
                    break;

                case "2":
                    console.log(this.facade.mostrarStock());
                    this.mostrarMenu();
                    break;

                case "3":
                    console.log(this.facade.mostrarPedidos());
                    this.mostrarMenu();
                    break;

                case "4":
                    console.log("👋 Saliendo del sistema...");
                    this.rl.close();
                    break;

                default:
                    console.log("❌ Opción no válida.");
                    this.mostrarMenu();
                    break;
            }
        });
    }
}

// --------------------- EJECUCIÓN ---------------------
const inventario = new Inventario();
const pedidos = new Pedidos();
const papeleria = new PapeleriaFacade(inventario, pedidos);

const cliente = new ClienteConsola(papeleria);
cliente.iniciar();
