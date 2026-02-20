💳 MicroCredit
Plataforma de Microcréditos
Proyecto Semana 02 — Gestor de Colección
Dominio asignado: Plataforma de Microcréditos

¿De qué trata mi dominio?
Mi dominio es una plataforma de microcréditos, es decir, una aplicación web que permite gestionar solicitudes de créditos de bajo monto destinados a personas naturales y pequeños emprendedores colombianos. Cada solicitud representa un microcrédito con datos del solicitante, propósito del crédito, tipo de financiación, nivel de riesgo, monto en pesos COP y plazo de pago en meses.
Este tipo de plataformas existen en el mundo real (como Bancamía, Fundación WWB o Adelante Colombia) y permiten que personas sin acceso a la banca tradicional puedan obtener capital para sus negocios, proyectos agropecuarios, mejoras de vivienda o emprendimientos.
Adaptaciones realizadas al dominio
1. Entidad principal: Solicitud de Crédito
En la plantilla genérica la entidad se llamaba 'Elemento'. Yo la reemplacé por Solicitud, que representa un microcrédito en proceso de evaluación o seguimiento.
Cada solicitud tiene estas propiedades específicas de mi dominio:

Propiedad	Tipo	Descripción
name	String	Nombre del solicitante (ej. 'María González')
description	String	Propósito del crédito (ej. 'capital para tienda de ropa')
category	String	Tipo de crédito (emprendimiento, agropecuario, etc.)
priority	String	Nivel de riesgo de la solicitud (bajo/medio/alto)
amount	Number	Monto solicitado en pesos colombianos COP
term	Number	Plazo de pago en meses (1 a 60)
active	Boolean	true = crédito activo / false = crédito cerrado/saldado

2. Categorías de mi dominio (CATEGORIES)
Reemplacé las categorías genéricas por los tipos de microcrédito más comunes en el sector de finanzas inclusivas colombiano:

const CATEGORIES = {
  emprendimiento: { name: 'Emprendimiento', emoji: '🚀' },
  agropecuario:   { name: 'Agropecuario',   emoji: '🌱' },
  comercio:       { name: 'Comercio',        emoji: '🏪' },
  vivienda:       { name: 'Vivienda',        emoji: '🏠' },
};
Estas categorías aparecen en el formulario de creación, en los filtros y en las tarjetas de cada solicitud como badges con emoji.

3. Niveles de riesgo (antes 'Prioridad')
El campo priority de la plantilla lo usé para representar el nivel de riesgo crediticio de la solicitud, que es un concepto clave en el análisis financiero:

const PRIORITIES = {
  high:   { name: 'Riesgo Alto',  color: '#F0584F' },  // 🔴 perfil de alto riesgo
  medium: { name: 'Riesgo Medio', color: '#F5C842' },  // 🟡 perfil estándar
  low:    { name: 'Riesgo Bajo',  color: '#3ECF8E' },  // 🟢 perfil confiable
};
El color del borde izquierdo de cada tarjeta cambia según el nivel de riesgo, dando una señal visual inmediata al analista de crédito.

4. Campos adicionales: monto y plazo
Esta fue la adición más importante del dominio. Ningún microcrédito tiene sentido sin conocer cuánto dinero se solicita y en cuánto tiempo se pagará. Se agregaron dos campos al formulario:

Campo HTML	Propiedad JS	Descripción
#item-amount	amount	Monto solicitado — input number, step $50.000
#item-term	term	Plazo en meses — input number, min 1 / max 60
Ambos campos se persisten en localStorage, se muestran en la tarjeta y se recuperan correctamente al editar una solicitud.

5. Función formatCurrency()
Agregué una función auxiliar para mostrar los montos en pesos colombianos con formato legible:

const formatCurrency = amount => {
  if (!amount || amount === 0) return '—';
  return new Intl.NumberFormat('es-CO', {
    style: 'currency', currency: 'COP', maximumFractionDigits: 0
  }).format(amount);
};
Ejemplo: 500000 → $ 500.000 · Usa la API nativa Intl.NumberFormat con localización es-CO para el separador de miles con punto (estándar colombiano).

6. Estados: Activo → Cerrado
En el dominio de microcréditos, marcar una solicitud como inactiva significa que el crédito fue saldado o cerrado. Por eso reemplacé los términos genéricos:

Término original	Término adaptado	Razón
Inactivo	Cerrado	Un crédito saldado se 'cierra'
Limpiar Inactivos	Limpiar Cerrados	Acción más precisa para el dominio
Activos	Activos	Se mantiene — aplica igual

7. LocalStorage con key de dominio
Los datos se persisten en el navegador usando una clave específica del dominio para no mezclarlos con otros proyectos del curso:

localStorage.getItem('microcreditos')
localStorage.setItem('microcreditos', JSON.stringify(itemsToSave))

8. Diseño visual (styles.css)
El diseño imita el de una plataforma financiera seria y confiable:
Fondo: dark editorial #0F0F11 con textura de dot-grid sutil
Cards: fondo #1F1F27 con borde #2A2A35 — elegante sobre fondo oscuro
Color de acento: ámbar/naranja #F5A742 — cálido y diferenciador
Tipografía: Syne (headers) + DM Sans (cuerpo) — ninguna fuente genérica
Borde lateral de tarjetas: cambia según el nivel de riesgo del crédito
Badges de monto (azul) y plazo (violeta) — identificables de un vistazo
Botones de acción visibles solo al hover — interfaz limpia


Características ES6+ utilizadas
Característica	Dónde la usé
Spread operator ...	createItem() para copiar objetos sin mutarlos, applyFilters() para encadenar resultados
Default parameters	getStats(itemsToAnalyze = []), applyFilters(filters = {})
Array.map()	updateItem(), toggleItemActive(), renderItems()
Array.filter()	deleteItem(), clearInactive(), todos los filtros por estado/categoría/riesgo
Array.reduce()	getStats() para contar por categoría y por nivel de riesgo
Array.find()	handleItemEdit() para encontrar la solicitud a editar
Destructuring	applyFilters() para extraer filtros, renderItem() para extraer propiedades
Template literals	Todo el HTML dinámico en renderItem() y en los badges
Operador ??	loadItems(), valores por defecto en createItem()
Optional chaining ?.	CATEGORIES[category]?.name, CATEGORIES[category]?.emoji
Intl.NumberFormat	formatCurrency() para formato de moneda COP


Inmutabilidad del estado
Nunca muto el array items directamente. Siempre creo arrays nuevos:

// ✅ Correcto — creo un array nuevo con spread
const newItems = [...items, newItem];

// ✅ Correcto — map devuelve un array nuevo
const updatedItems = items.map(item =>
  item.id === id ? { ...item, ...updates } : item
);

// ❌ Nunca hago esto
items.push(newItem);
items[0].name = 'otro nombre';


Cómo conectar los archivos
En el index.html, la última línea antes de </body> debe apuntar al archivo JavaScript:

<script src="starter/script.js"></script>

⚠️ Verificar que la ruta coincida con la ubicación real del archivo dentro de la carpeta del proyecto.


Checklist de entrega
✅ Categorías adaptadas al dominio de microcréditos
✅ Campos adicionales: monto (COP) y plazo (meses)
✅ CRUD completo: crear, leer, actualizar, eliminar
✅ Toggle activo / cerrado por solicitud
✅ Filtros por estado, tipo de crédito y nivel de riesgo
✅ Búsqueda en tiempo real por nombre y descripción
✅ Estadísticas generales con conteo por categoría
✅ Formato de moneda colombiana con Intl.NumberFormat
✅ Persistencia con localStorage (key: microcreditos)
✅ Inmutabilidad del estado en todo el código
✅ Comentarios en español, nomenclatura técnica en inglés
✅ Uso de: spread, map, filter, reduce, find, destructuring, template literals


💳 MicroCredit — Plataforma de Microcréditos · Proyecto Semana 02 · 2025