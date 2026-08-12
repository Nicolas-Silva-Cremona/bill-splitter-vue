# Divisor de gastos — Vue 3

![Vue](https://img.shields.io/badge/Vue_3-4FC08D?style=flat&logo=vue.js&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat&logo=vite&logoColor=white)
![Vitest](https://img.shields.io/badge/tested_with-Vitest-6E9F18?style=flat&logo=vitest&logoColor=white)
![License](https://img.shields.io/badge/license-MIT-green)

Aplicación pequeña para repartir gastos entre un grupo de amigos y calcular
quién le debe dinero a quién, hecha con **Vue 3 y Composition API** sobre
Vite. Sin backend: todo vive en el navegador, persistido en `localStorage`.

Es la pieza más pequeña del portfolio a propósito — un solo caso de uso,
sin autenticación ni base de datos — porque el objetivo es mostrar Vue como
lenguaje/framework (reactividad, composables, props/emits) con el mismo
nivel honesto que Angular o React en este portfolio: suficiente para
construir algo real y bien organizado, no una demo de arquitectura a gran
escala.

## ¿Qué hace esto?

1. Añades amigos al grupo.
2. Registras gastos: descripción, importe, quién pagó y entre quiénes se
   reparte.
3. La app calcula el balance de cada persona (a favor o en contra) y una
   lista de transacciones mínimas para saldar cuentas — "Luis le debe
   10,00 € a Ana" en vez de que cada uno tenga que hacer la cuenta.

## Funcionalidades

- Gestión de amigos (añadir/quitar) — quitar a alguien limpia también su
  rastro en los gastos ya registrados
- Registro de gastos con reparto selectivo (no todos los gastos son entre
  todo el grupo)
- Cálculo de balances netos en céntimos, para no arrastrar errores de
  redondeo de coma flotante
- Algoritmo de liquidación de deudas (`computeSettlements`): reduce N
  deudas cruzadas a una lista corta de "quién paga a quién"
- Persistencia automática en `localStorage`, sin backend
- 8 tests unitarios con Vitest sobre la lógica de cálculo (`src/composables/settlement.js`)

## Cómo ejecutarlo

```bash
git clone https://github.com/Nicolas-Silva-Cremona/bill-splitter-vue.git
cd bill-splitter-vue
npm install

npm run dev       # http://localhost:5173
npm run build      # build de producción a dist/
npm test           # 8 tests con Vitest
```

## Arquitectura

```
src/
  composables/
    settlement.js       → funciones puras: computeBalances, computeSettlements (con tests)
    useBillSplitter.js   → estado reactivo + persistencia, envuelve las funciones puras
  components/
    FriendManager.vue    → alta/baja de amigos
    ExpenseForm.vue       → formulario de nuevo gasto
    ExpenseList.vue       → listado de gastos registrados
    BalanceSummary.vue    → balances y liquidación de deudas
  App.vue                → compone todo, consume el composable
```

## Decisiones técnicas

- **La lógica de cálculo vive fuera de los componentes, en funciones
  puras (`settlement.js`)**: `computeBalances` y `computeSettlements` no
  tocan Vue en absoluto — reciben datos, devuelven datos. Eso es lo que
  permite testearlas con Vitest sin montar un solo componente ni simular
  el DOM.
- **Balances en céntimos (enteros), no en euros con decimales**: igual que
  en `sql-analytics-portfolio` y `rastreador-gastos-api-python`, sumar
  dinero en coma flotante acumula errores; el redondeo solo pasa una vez,
  al repartir un gasto entre varias personas (`computeBalances` reparte el
  resto céntimo a céntimo para que la suma cuadre siempre).
- **Liquidación con un algoritmo voraz, no el óptimo exacto**: emparejar
  al mayor deudor con el mayor acreedor en cada paso no siempre da el
  número mínimo absoluto de transacciones (eso es un problema de
  optimización más complejo), pero para un grupo de amigos es
  suficientemente bueno y mucho más simple de leer y mantener.
- **Un composable por responsabilidad**: `settlement.js` es matemática
  pura; `useBillSplitter.js` es estado + `localStorage`. Separarlos hizo
  más fácil escribir los tests y también más fácil de leer cada uno por
  separado.

## Licencia

MIT. Ver [LICENSE](LICENSE).
