import type { Product } from "@/types";
import type { ShopMode } from "@/context/ShopModeContext";

export type CategorySlug =
  | "cajas-para-tortas"
  | "cintas-para-tortas"
  | "impresion-comestible"
  | "toppers"
  | "talleres"
  | "tortas";

export type CategoryFaqItem = {
  question: string;
  answer: string;
};

export type CategoryPageView = {
  slug: CategorySlug;
  mode: ShopMode;
  title: string;
  description: string;
  h1: string;
  h1Em?: string;
  label: string;
  intro: string;
  faqs: CategoryFaqItem[];
};

type CategoryPageConfig = CategoryPageView & {
  matchProduct: (product: Product) => boolean;
};

function norm(s: string) {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function categoryIncludes(product: Product, ...needles: string[]) {
  const cat = norm(product.category || "");
  const name = norm(product.name || "");
  return needles.some((n) => cat.includes(norm(n)) || name.includes(norm(n)));
}

export const CATEGORY_PAGES: CategoryPageConfig[] = [
  {
    slug: "cajas-para-tortas",
    mode: "shop",
    label: "Dulces Antojos Shop",
    title: "Cajas para tortas por mayor en Santiago | Dulces Antojos",
    description:
      "Cajas para tortas premium en Santiago: cartón, visor y packs mayoristas. Despacho RM y regiones. Cotiza por WhatsApp.",
    h1: "CAJAS PARA TORTAS",
    h1Em: "por mayor",
    intro:
      "En Santiago vendemos cajas para tortas por mayor y por unidad: cartón premium, modelos con visor y packs para reposteras y pastelerías. Son ideales para entregar pasteles prolijos, armar mesas dulces en fiestas de fin de año o abastecer tu negocio con despacho en la RM y envíos a regiones.",
    faqs: [
      {
        question: "¿Venden cajas para tortas por mayor en Santiago?",
        answer:
          "Sí. Tenemos precios por unidad y packs mayoristas según el modelo y el tamaño. Escríbenos por WhatsApp con la cantidad que necesitas y te cotizamos despacho en la Región Metropolitana o envío a regiones.",
      },
      {
        question: "¿Qué tamaños de cajas para tortas tienen?",
        answer:
          "El catálogo incluye medidas habituales para tortas redondas y cuadradas (por ejemplo 20 cm y 25 cm) y opciones con visor. Revisa los productos activos en esta página o consulta por WhatsApp si buscas un volumen o medida específica.",
      },
      {
        question: "¿Hacen despacho de cajas dentro de Santiago?",
        answer:
          "Sí, coordinamos despacho en la RM y también retiro en tienda. El costo de despacho depende de la comuna y se calcula al comprar en la web.",
      },
    ],
    matchProduct: (p) =>
      p.mode === "shop" &&
      (categoryIncludes(p, "carton", "cartón", "visor", "pack", "caja", "cajas") ||
        categoryIncludes(p, "caja feliz")),
  },
  {
    slug: "cintas-para-tortas",
    mode: "shop",
    label: "Dulces Antojos Shop",
    title: "Cintas para tortas en Santiago | Dulces Antojos Shop",
    description:
      "Cintas decorativas para tortas y repostería en Santiago. Compra online con Mercado Pago y despacho a domicilio.",
    h1: "CINTAS PARA TORTAS",
    h1Em: "decoración",
    intro:
      "Cintas para tortas y detalles de decoración para dar un acabado prolijo a tus pasteles en Santiago. Son un complemento ideal para reposteras caseras, pastelerías y mesas dulces de Navidad o celebraciones.",
    faqs: [
      {
        question: "¿Para qué se usan las cintas para tortas?",
        answer:
          "Sirven para cubrir la base del bizcocho, marcar capas, cerrar tortas envinadas o sumar un detalle de color. Son muy usadas en tortas de cumpleaños, bautizos y mesas de fiesta.",
      },
      {
        question: "¿Puedo comprar cintas junto con cajas para tortas?",
        answer:
          "Sí. Puedes armar tu pedido en la tienda online con cintas, cajas y otros insumos shop, y pagar con Mercado Pago. El despacho se coordina igual que el resto del catálogo.",
      },
      {
        question: "¿Tienen despacho en Santiago?",
        answer:
          "Sí, despacho en la Región Metropolitana y retiro en tienda. Para otras ciudades consulta envío a regiones por WhatsApp.",
      },
    ],
    matchProduct: (p) => p.mode === "shop" && categoryIncludes(p, "cinta", "cintas", "ribbon"),
  },
  {
    slug: "impresion-comestible",
    mode: "shop",
    label: "Dulces Antojos Shop",
    title: "Impresión comestible para tortas en Santiago | Dulces Antojos",
    description:
      "Impresión comestible en lámina de azúcar y arroz para tortas. Lista en 24 h. Despacho Santiago y regiones.",
    h1: "IMPRESIÓN COMESTIBLE",
    h1Em: "para tortas",
    intro:
      "Ofrecemos impresión comestible para tortas con foto, logo o diseño personalizado en lámina de azúcar o arroz. Ideal para cumpleaños, baby shower, empresas y regalos de Navidad en Santiago; pedimos anticipación para dejar tu impresión lista con buena calidad.",
    faqs: [
      {
        question: "¿Puedo pedir impresión comestible para tortas con foto?",
        answer:
          "Sí. Envíanos tu imagen por WhatsApp o correo según te indiquemos al comprar. Trabajamos en lámina comestible apta para tortas y revisamos que el diseño tenga buena resolución antes de imprimir.",
      },
      {
        question: "¿Cuánto se demora la impresión comestible?",
        answer:
          "Depende de la cantidad y la fecha del evento. En muchos pedidos de Santiago la preparación puede estar lista en torno a 24 horas hábiles, pero en fechas altas conviene pedir con más anticipación.",
      },
      {
        question: "¿Hacen despacho de impresiones comestibles en Santiago?",
        answer:
          "Sí, puedes combinar la impresión con otros productos del shop y despachar en la RM, retirar en tienda o coordinar envío a regiones.",
      },
    ],
    matchProduct: (p) =>
      p.mode === "shop" &&
      categoryIncludes(
        p,
        "impresion",
        "impresión",
        "comestible",
        "azucar",
        "azúcar",
        "arroz",
        "wafer"
      ),
  },
  {
    slug: "toppers",
    mode: "shop",
    label: "Dulces Antojos Shop",
    title: "Toppers para tortas en Santiago | Dulces Antojos",
    description:
      "Toppers y adornos para tortas personalizados. Compra en Dulces Antojos Shop con despacho en Santiago.",
    h1: "TOPPERS",
    h1Em: "para tortas",
    intro:
      "Toppers personalizados y adornos listos para coronar tus tortas en Santiago: mensajes, edades, temáticas y detalles para fiestas o regalos de fin de año. Complementa con cajas y cintas del shop para entregar un pastel completo.",
    faqs: [
      {
        question: "¿Los toppers se pueden personalizar?",
        answer:
          "Según el modelo, puedes elegir textos, colores o temáticas. Para un diseño a medida escríbenos por WhatsApp con la fecha del evento y la idea que tienes.",
      },
      {
        question: "¿Los toppers sirven para cualquier tamaño de torta?",
        answer:
          "La mayoría funciona bien en tortas medianas y grandes. Si tu pastel es muy alto o pequeño, cuéntanos al consultar y te recomendamos la opción adecuada.",
      },
      {
        question: "¿Cómo compro toppers con despacho?",
        answer:
          "Agrega los productos al carrito en esta tienda, paga con Mercado Pago y elige despacho en Santiago, retiro o envío a regiones según disponibilidad.",
      },
    ],
    matchProduct: (p) => p.mode === "shop" && categoryIncludes(p, "topper", "toppers"),
  },
  {
    slug: "talleres",
    mode: "shop",
    label: "Dulces Antojos Shop",
    title: "Talleres de repostería online | Dulces Antojos",
    description:
      "Talleres y cursos de repostería online con Dulces Antojos. Aprende técnicas para tortas y decoración.",
    h1: "TALLERES",
    h1Em: "de repostería",
    intro:
      "Talleres de repostería en Santiago y modalidad online para aprender decoración, bizcochos y técnicas prácticas desde casa. Revisa los cursos activos, qué incluye cada uno y las fechas disponibles antes de inscribirte.",
    faqs: [
      {
        question: "¿Los talleres son presenciales u online?",
        answer:
          "Ofrecemos experiencias según el curso: algunas son online con materiales indicados y otras pueden incluir encuentros en Santiago. Cada producto del catálogo describe la modalidad.",
      },
      {
        question: "¿Necesito experiencia previa en repostería?",
        answer:
          "Hay talleres para distintos niveles. Lee la descripción del curso o escríbenos por WhatsApp y te orientamos según lo que quieras aprender.",
      },
      {
        question: "¿Cómo me inscribo a un taller?",
        answer:
          "Cuando el curso está publicado, puedes comprarlo como producto shop con Mercado Pago. Si no ves fechas abiertas, consulta por WhatsApp para la próxima convocatoria.",
      },
    ],
    matchProduct: (p) => p.mode === "shop" && categoryIncludes(p, "taller", "talleres", "curso"),
  },
  {
    slug: "tortas",
    mode: "pasteleria",
    label: "Pastelería",
    title: "Tortas a domicilio en Santiago | Dulces Antojos",
    description:
      "Tortas y postres artesanales con despacho en Santiago y regiones. Pide online y paga con Mercado Pago.",
    h1: "TORTAS",
    h1Em: "a domicilio",
    intro:
      "Tortas a pedido y postres artesanales para celebrar en Santiago: cumpleaños, reuniones de oficina y fiestas de Navidad. Muchas opciones se arman según porciones, sabor y fecha; cotiza por WhatsApp si no ves tu torta listada en el catálogo.",
    faqs: [
      {
        question: "¿Las tortas se hacen a pedido?",
        answer:
          "Sí. Trabajamos pedidos con anticipación según sabor, tamaño y decoración. Si necesitas una torta para una fecha cercana, escríbenos por WhatsApp con el detalle y confirmamos disponibilidad.",
      },
      {
        question: "¿Hacen despacho de tortas en Santiago?",
        answer:
          "Coordinamos despacho en la Región Metropolitana y en algunos casos envío a regiones. El costo y el horario dependen de la comuna y del tipo de producto.",
      },
      {
        question: "¿Puedo pagar las tortas con Mercado Pago?",
        answer:
          "Cuando el producto está publicado en la web puedes pagar con Mercado Pago como en el resto de la pastelería. Para tortas personalizadas te enviamos la cotización y el link de pago correspondiente.",
      },
    ],
    matchProduct: (p) =>
      p.mode === "pasteleria" &&
      categoryIncludes(p, "torta", "tortas", "cheesecake", "postre", "brownie"),
  },
];

const bySlug = new Map(CATEGORY_PAGES.map((c) => [c.slug, c]));

export function getCategoryPage(slug: string): CategoryPageConfig | undefined {
  return bySlug.get(slug as CategorySlug);
}

export function getCategoryPageView(slug: string): CategoryPageView | undefined {
  const page = getCategoryPage(slug);
  if (!page) return undefined;
  return {
    slug: page.slug,
    mode: page.mode,
    title: page.title,
    description: page.description,
    h1: page.h1,
    h1Em: page.h1Em,
    label: page.label,
    intro: page.intro,
    faqs: page.faqs,
  };
}

export function getAllCategorySlugs(): CategorySlug[] {
  return CATEGORY_PAGES.map((c) => c.slug);
}

export function filterProductsForCategory(
  products: Product[],
  config: CategoryPageConfig
): Product[] {
  return products.filter(config.matchProduct);
}

export function categorySlugsWithProducts(products: Product[]): CategorySlug[] {
  return CATEGORY_PAGES.filter(
    (page) => filterProductsForCategory(products, page).length > 0
  ).map((p) => p.slug);
}
