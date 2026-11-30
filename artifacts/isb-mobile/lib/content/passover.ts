export type PassoverItem = {
  name: string;
  nameEs: string;
  status: "remove" | "allowed" | "check";
  note: string;
  noteEs: string;
};

export const PASSOVER_ITEMS: PassoverItem[] = [
  { name: "Bread (leavened)", nameEs: "Pan (con levadura)", status: "remove", note: "All leavened bread must be removed — Exodus 12:15", noteEs: "Todo pan con levadura debe ser eliminado — Éxodo 12:15" },
  { name: "Flour tortillas", nameEs: "Tortillas de harina", status: "remove", note: "Contains leavening agents — remove from home", noteEs: "Contiene agentes leudantes — eliminar del hogar" },
  { name: "Cake / Pastries", nameEs: "Pastel / Repostería", status: "remove", note: "Made with yeast or baking powder — Exodus 13:7", noteEs: "Hechos con levadura o polvo de hornear — Éxodo 13:7" },
  { name: "Cookies / Crackers", nameEs: "Galletas", status: "remove", note: "Most contain leavening — check ingredients", noteEs: "La mayoría contienen levadura — revisar ingredientes" },
  { name: "Beer / Malt beverages", nameEs: "Cerveza / Bebidas de malta", status: "remove", note: "Brewed with yeast — fermented grain", noteEs: "Elaborada con levadura — grano fermentado" },
  { name: "Cereal (most brands)", nameEs: "Cereal (mayoría de marcas)", status: "remove", note: "Often contains malt or leavening", noteEs: "A menudo contiene malta o leudantes" },
  { name: "Pizza / Pizza dough", nameEs: "Pizza / Masa de pizza", status: "remove", note: "Dough is leavened — Exodus 12:19", noteEs: "La masa es leudada — Éxodo 12:19" },
  { name: "Pancakes / Waffles", nameEs: "Panqueques / Waffles", status: "remove", note: "Made with baking powder or yeast", noteEs: "Hechos con polvo de hornear o levadura" },
  { name: "Pasta (some types)", nameEs: "Pasta (algunos tipos)", status: "check", note: "Check ingredients — some contain yeast or egg-based leavening", noteEs: "Revisar ingredientes — algunos contienen levadura" },
  { name: "Baking soda / Baking powder", nameEs: "Bicarbonato / Polvo de hornear", status: "remove", note: "Leavening agents — remove from home during the feast", noteEs: "Agentes leudantes — eliminar del hogar durante la fiesta" },
  { name: "Yeast packets", nameEs: "Paquetes de levadura", status: "remove", note: "Seor/leaven itself — must be removed — Exodus 12:15", noteEs: "La levadura misma — debe ser eliminada — Éxodo 12:15" },
  { name: "Sourdough starter", nameEs: "Masa madre", status: "remove", note: "Active leaven culture — discard before Passover", noteEs: "Cultivo de levadura activo — descartar antes de Pascua" },
  { name: "Breadcrumbs / Croutons", nameEs: "Pan rallado / Crutones", status: "remove", note: "Made from leavened bread", noteEs: "Hechos de pan con levadura" },
  { name: "Soy sauce (some brands)", nameEs: "Salsa de soja (algunas marcas)", status: "check", note: "Some contain wheat ferment — check label", noteEs: "Algunos contienen fermento de trigo — revisar etiqueta" },
  { name: "Vinegar (malt vinegar)", nameEs: "Vinagre (de malta)", status: "check", note: "Malt vinegar is grain-based ferment — apple cider vinegar is fine", noteEs: "El vinagre de malta es fermento de grano — el de manzana está bien" },
  { name: "Unleavened bread / Matzah", nameEs: "Pan sin levadura / Matzá", status: "allowed", note: "Commanded to eat — Exodus 12:18, Leviticus 23:6", noteEs: "Mandado a comer — Éxodo 12:18, Levítico 23:6" },
  { name: "Corn tortillas", nameEs: "Tortillas de maíz", status: "allowed", note: "No leavening — made from corn masa only", noteEs: "Sin levadura — hechas solo de masa de maíz" },
  { name: "Fresh fruits & vegetables", nameEs: "Frutas y verduras frescas", status: "allowed", note: "No leaven — clean and permissible", noteEs: "Sin levadura — limpias y permitidas" },
  { name: "Meat (clean animals)", nameEs: "Carne (animales limpios)", status: "allowed", note: "Beef, lamb, chicken, turkey, clean fish — Leviticus 11", noteEs: "Res, cordero, pollo, pavo, pescado limpio — Levítico 11" },
  { name: "Rice", nameEs: "Arroz", status: "allowed", note: "Not a leavened grain product — permissible", noteEs: "No es un producto de grano leudado — permitido" },
  { name: "Eggs", nameEs: "Huevos", status: "allowed", note: "No leaven — clean and permissible", noteEs: "Sin levadura — limpios y permitidos" },
  { name: "Nuts & Seeds", nameEs: "Nueces y semillas", status: "allowed", note: "No leaven — clean and permissible", noteEs: "Sin levadura — limpias y permitidas" },
  { name: "Butter / Olive oil", nameEs: "Mantequilla / Aceite de oliva", status: "allowed", note: "No leaven — clean and permissible", noteEs: "Sin levadura — limpios y permitidos" },
  { name: "Honey", nameEs: "Miel", status: "allowed", note: "Natural sweetener — no leaven", noteEs: "Endulzante natural — sin levadura" },
  { name: "Herbs & Bitter herbs", nameEs: "Hierbas y hierbas amargas", status: "allowed", note: "Commanded with Passover meal — Exodus 12:8", noteEs: "Mandadas con la cena de Pascua — Éxodo 12:8" },
  { name: "Wine / Grape juice", nameEs: "Vino / Jugo de uva", status: "allowed", note: "Fruit of the vine — not grain-based ferment", noteEs: "Fruto de la vid — no es fermento de grano" },
];
